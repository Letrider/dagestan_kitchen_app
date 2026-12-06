import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma.service';
import { AuthUser } from '../auth/auth-user.type';
import {
  CreateRecipeDraftDto,
  UpdateRecipeDraftDto,
} from './dto/recipe-draft.dto';
import { ReviewRecipeDraftDto } from './dto/review-recipe-draft.dto';
import {
  APPROVED_RECIPE_CATEGORIES,
  APPROVED_RECIPE_SIZES,
} from './dish-taxonomy';
import { UpsertAuthorProfileDto } from './dto/upsert-author-profile.dto';
import { RegisterAuthorDto } from './dto/register-author.dto';
import { ListModerationQueueDto } from './dto/list-moderation-queue.dto';
import { RecipeImageStorage } from './recipe-image-storage';
import { RecipeImagesService } from './recipe-images.service';
import { moderationSearchConditions } from './moderation-search';

const EDITABLE_STATUSES = new Set(['draft', 'needs_changes']);
const REVIEWABLE_STATUSES = new Set(['pending_review']);
const SUPPORTED_TRANSLATION_LANGUAGES = ['en', 'fr'] as const;

type DraftTranslationContent = {
  name?: string;
  info?: string;
  steps?: string[];
  ingredients?: string[];
};

@Injectable()
export class AuthorsService {
  private readonly logger = new Logger(AuthorsService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly imageStorage: RecipeImageStorage,
    private readonly images: RecipeImagesService,
  ) {}

  async getMe(user: AuthUser) {
    this.assertRegisteredUser(user);

    return this.prisma.authorProfile.findUnique({
      where: { userId: user.sub },
      include: {
        drafts: {
          orderBy: { updatedAt: 'desc' },
        },
      },
    });
  }

  async upsertProfile(user: AuthUser, dto: UpsertAuthorProfileDto) {
    this.assertRegisteredUser(user);
    const existing = await this.prisma.authorProfile.findUnique({
      where: { userId: user.sub },
    });
    if (!existing) {
      throw new BadRequestException(
        'Register as an author before editing your profile',
      );
    }

    return this.prisma.authorProfile.update({
      where: { userId: user.sub },
      data: {
        bio: dto.bio,
        avatarUrl: dto.avatarUrl,
        links: dto.links,
      },
      include: {
        drafts: {
          orderBy: { updatedAt: 'desc' },
        },
      },
    });
  }

  async checkDisplayNameAvailability(displayName?: string) {
    const normalized = displayName?.trim();
    if (!normalized || normalized.length < 3) return { available: false };
    const existing = await this.prisma.authorProfile.findFirst({
      where: { displayName: { equals: normalized, mode: 'insensitive' } },
      select: { id: true },
    });
    return { available: !existing };
  }

  async registerAuthor(user: AuthUser, dto: RegisterAuthorDto) {
    this.assertRegisteredUser(user);
    const displayName = dto.displayName.trim();
    const existingProfile = await this.prisma.authorProfile.findUnique({
      where: { userId: user.sub },
    });
    if (existingProfile)
      throw new BadRequestException('Author profile already registered');
    const { available } = await this.checkDisplayNameAvailability(displayName);
    if (!available)
      throw new BadRequestException('Author display name is already taken');

    const profile = await this.prisma.authorProfile.create({
      data: {
        userId: user.sub,
        displayName,
        bio: dto.bio?.trim() || null,
        links: [],
      },
      include: { drafts: { orderBy: { updatedAt: 'desc' } } },
    });
    await this.prisma.user.updateMany({
      where: { id: user.sub, role: 'user' },
      data: { role: 'author' },
    });
    return profile;
  }

  async listDrafts(user: AuthUser) {
    this.assertRegisteredUser(user);
    const author = await this.requireAuthorProfile(user.sub);

    return this.prisma.recipeDraft.findMany({
      where: { authorId: author.id },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getDraft(user: AuthUser, draftId: string) {
    this.assertRegisteredUser(user);
    const draft = await this.prisma.recipeDraft.findUnique({
      where: { id: draftId },
      include: { moderationEvents: { orderBy: { createdAt: 'desc' } } },
    });

    if (!draft || draft.userId !== user.sub) {
      throw new NotFoundException('Recipe draft not found');
    }

    return draft;
  }

  async createDraft(user: AuthUser, dto: CreateRecipeDraftDto) {
    this.assertRegisteredUser(user);
    const author = await this.requireAuthorProfile(user.sub);
    await this.images.assertCanUse(user, dto.imageUrl);

    return this.prisma.recipeDraft.create({
      data: {
        author: { connect: { id: author.id } },
        user: { connect: { id: user.sub } },
        ...this.toDraftData(dto),
      },
    });
  }

  async uploadImage(
    user: AuthUser,
    file?: { buffer: Buffer; mimetype: string; size: number },
  ) {
    this.assertRegisteredUser(user);
    await this.requireAuthorProfile(user.sub);

    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const image = await this.imageStorage.save(file.buffer);
    try {
      await this.prisma.recipeImage.create({
        data: { id: image.id, userId: user.sub, storage: image.storage },
      });
    } catch (error) {
      try {
        await this.imageStorage.remove(image);
      } catch (cleanupError) {
        this.logger.error(
          'Failed to clean up image after database error',
          cleanupError,
        );
      }
      throw error;
    }
    return { url: image.url, mimeType: image.mimeType, size: image.size };
  }

  async updateDraft(
    user: AuthUser,
    draftId: string,
    dto: UpdateRecipeDraftDto,
  ) {
    this.assertRegisteredUser(user);
    const draft = await this.getOwnedDraft(user.sub, draftId);

    if (!EDITABLE_STATUSES.has(draft.status)) {
      throw new BadRequestException(
        'Only draft or needs_changes recipes can be edited',
      );
    }
    await this.images.assertCanUse(user, dto.imageUrl, draft.imageUrl);

    return this.prisma.recipeDraft.update({
      where: { id: draftId },
      data: {
        ...this.toDraftData(dto),
        status: draft.status === 'needs_changes' ? 'draft' : draft.status,
        moderatorComment:
          draft.status === 'needs_changes' ? null : draft.moderatorComment,
      },
    });
  }

  async submitDraft(user: AuthUser, draftId: string) {
    this.assertRegisteredUser(user);
    const draft = await this.getOwnedDraft(user.sub, draftId);

    if (!EDITABLE_STATUSES.has(draft.status)) {
      throw new BadRequestException(
        'Only draft or needs_changes recipes can be submitted',
      );
    }

    this.validateReadyForReview(draft);

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.recipeDraft.update({
        where: { id: draftId },
        data: {
          status: 'pending_review',
          submittedAt: new Date(),
          moderatorComment: null,
        },
      });

      await tx.recipeModerationEvent.create({
        data: {
          draftId,
          action: 'submitted',
          comment: null,
        },
      });

      return updated;
    });
  }

  async listModerationQueue(user: AuthUser, query: ListModerationQueueDto) {
    await this.assertModerator(user);
    const status = query.status ?? 'pending_review';
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const searchQuery = query.query?.trim();
    const where = { status, AND: moderationSearchConditions(searchQuery) };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.recipeDraft.findMany({
        where,
        include: {
          author: true,
          user: { select: { name: true } },
          moderationEvents: { orderBy: { createdAt: 'desc' }, take: 5 },
        },
        orderBy: [{ submittedAt: 'asc' }, { updatedAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.recipeDraft.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      hasNextPage: page * pageSize < total,
      hasPreviousPage: page > 1,
      query: searchQuery ?? '',
      status,
    };
  }

  async getModerationDraft(user: AuthUser, draftId: string) {
    await this.assertModerator(user);
    const draft = await this.prisma.recipeDraft.findFirst({
      where: {
        id: draftId,
        status: {
          in: ['pending_review', 'needs_changes', 'approved', 'rejected'],
        },
      },
      include: {
        author: true,
        user: { select: { name: true } },
        moderationEvents: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });
    if (!draft) throw new NotFoundException('Recipe draft not found');
    return draft;
  }

  async reviewDraft(
    user: AuthUser,
    draftId: string,
    dto: ReviewRecipeDraftDto,
  ) {
    await this.assertModerator(user);
    const draft = await this.prisma.recipeDraft.findUnique({
      where: { id: draftId },
    });

    if (!draft) {
      throw new NotFoundException('Recipe draft not found');
    }

    if (!REVIEWABLE_STATUSES.has(draft.status)) {
      throw new BadRequestException(
        'Only pending_review recipes can be reviewed',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      let publishedDishId = draft.publishedDishId;

      if (dto.action === 'approved') {
        publishedDishId = publishedDishId ?? `author_${draft.id}`;

        await tx.dish.upsert({
          where: { id: publishedDishId },
          create: this.toDishData(draft, publishedDishId),
          update: this.toDishData(draft, publishedDishId),
        });

        const translations = this.extractDraftTranslations(draft.translations);

        for (const translation of translations) {
          await tx.dishTranslation.upsert({
            where: {
              dishId_language: {
                dishId: publishedDishId,
                language: translation.language,
              },
            },
            create: {
              dishId: publishedDishId,
              language: translation.language,
              name: translation.name,
              info: translation.info,
              steps: translation.steps,
              ingredients: translation.ingredients,
            },
            update: {
              name: translation.name,
              info: translation.info,
              steps: translation.steps,
              ingredients: translation.ingredients,
            },
          });
        }
      }

      const updated = await tx.recipeDraft.update({
        where: { id: draftId },
        data: {
          status: dto.action,
          publishedDishId,
          moderatorComment: dto.comment,
          reviewedAt: new Date(),
        },
      });

      await tx.recipeModerationEvent.create({
        data: {
          draftId,
          moderatorId: user.sub,
          action: dto.action,
          comment: dto.comment,
        },
      });

      return updated;
    });
  }

  private assertRegisteredUser(user: AuthUser) {
    if (!user?.sub || user.isGuest) {
      throw new ForbiddenException(
        'Only registered users can use author recipes',
      );
    }
  }

  private async assertModerator(user: AuthUser) {
    this.assertRegisteredUser(user);
    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { email: true, role: true },
    });
    const adminEmails = new Set(
      this.configService
        .get<string>('ADMIN_EMAILS')
        ?.split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean) ?? [],
    );
    const isModerator =
      dbUser?.role === 'moderator' ||
      dbUser?.role === 'admin' ||
      adminEmails.has((dbUser?.email ?? '').toLowerCase());

    if (!isModerator) {
      throw new ForbiddenException('Moderator access required');
    }
  }

  private async requireAuthorProfile(userId: string) {
    const author = await this.prisma.authorProfile.findUnique({
      where: { userId },
    });

    if (!author) {
      throw new BadRequestException(
        'Create author profile before working with recipes',
      );
    }

    return author;
  }

  private async getOwnedDraft(userId: string, draftId: string) {
    const draft = await this.prisma.recipeDraft.findUnique({
      where: { id: draftId },
    });

    if (!draft || draft.userId !== userId) {
      throw new NotFoundException('Recipe draft not found');
    }

    return draft;
  }

  private validateReadyForReview(draft: {
    name: string;
    steps: string[];
    ingredients: string[];
  }) {
    if (!draft.name.trim()) {
      throw new BadRequestException('Recipe name is required');
    }

    if (draft.steps.length === 0) {
      throw new BadRequestException('At least one step is required');
    }

    if (draft.ingredients.length === 0) {
      throw new BadRequestException('At least one ingredient is required');
    }
  }

  private toDraftData(dto: CreateRecipeDraftDto | UpdateRecipeDraftDto) {
    const categories = dto.categories ?? [];
    const invalidCategories = categories.filter(
      (category) => !APPROVED_RECIPE_CATEGORIES.includes(category as any),
    );

    if (invalidCategories.length > 0) {
      throw new BadRequestException(
        `Unsupported recipe categories: ${invalidCategories.join(', ')}`,
      );
    }

    if (dto.size && !APPROVED_RECIPE_SIZES.includes(dto.size as any)) {
      throw new BadRequestException('Unsupported recipe size');
    }

    return {
      name: dto.name?.trim(),
      categories,
      time: dto.time,
      imgClass: dto.imgClass ?? 'Traditional_FULL',
      imageUrl: dto.imageUrl,
      info: dto.info,
      steps: dto.steps ?? [],
      stepSeconds: dto.stepSeconds ?? [],
      ingredients: dto.ingredients ?? [],
      orderPhraseRu: dto.orderPhraseRu,
      persons: dto.persons,
      size: dto.size,
      translations: dto.translations as any,
    };
  }

  private toDishData(
    draft: {
      id: string;
      authorId: string;
      name: string;
      categories: string[];
      time: number | null;
      imgClass: string;
      imageUrl: string | null;
      info: string | null;
      steps: string[];
      stepSeconds: number[];
      ingredients: string[];
      orderPhraseRu: string | null;
    },
    dishId: string,
  ) {
    return {
      id: dishId,
      name: draft.name,
      categories: draft.categories,
      time: draft.time,
      imgClass: draft.imgClass || 'Traditional_FULL',
      imageUrl: draft.imageUrl,
      info: draft.info,
      steps: draft.steps,
      stepSeconds: draft.stepSeconds,
      ingredients: draft.ingredients,
      orderPhraseRu: draft.orderPhraseRu,
      sourceType: 'author',
      authorId: draft.authorId,
      rate: 0,
    };
  }

  private extractDraftTranslations(translations: unknown) {
    if (!translations || typeof translations !== 'object') {
      return [];
    }

    const translationRecord = translations as Record<string, unknown>;

    return SUPPORTED_TRANSLATION_LANGUAGES.flatMap((language) => {
      const value = translationRecord[language];

      if (!value || typeof value !== 'object') {
        return [];
      }

      const content = value as DraftTranslationContent;
      const name = content.name?.trim();

      if (!name) {
        return [];
      }

      return [
        {
          language,
          name,
          info: content.info?.trim() ?? null,
          steps: Array.isArray(content.steps)
            ? content.steps
                .map((step) => (typeof step === 'string' ? step.trim() : ''))
                .filter(Boolean)
            : [],
          ingredients: Array.isArray(content.ingredients)
            ? content.ingredients
                .map((ingredient) =>
                  typeof ingredient === 'string' ? ingredient.trim() : '',
                )
                .filter(Boolean)
            : [],
        },
      ];
    });
  }
}
