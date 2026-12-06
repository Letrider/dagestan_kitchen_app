import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthUser } from '../auth/auth-user.type';
import { PrismaService } from '../common/prisma.service';
import { RecipeImageStorage } from './recipe-image-storage';

const generated =
  /^\/uploads\/authors\/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/(320|768|1600)\.webp$/i;
const legacy =
  /^\/uploads\/authors\/([a-z0-9_-][a-z0-9_.-]*\.(?:jpe?g|png|webp|gif|avif|heic|heif|bmp|tiff?))$/i;

function parsePath(path: string) {
  const variant = path.match(generated);
  if (variant) {
    return {
      id: variant[1],
      canonical: `/uploads/authors/${variant[1]}/768.webp`,
      type: 'image/webp',
    };
  }
  const single = path.match(legacy);
  if (!single) throw new NotFoundException('Image not found');
  const extension = single[1].split('.').pop()?.toLowerCase();
  return {
    id: undefined,
    canonical: path,
    type:
      extension === 'jpg'
        ? 'image/jpeg'
        : extension === 'tif'
          ? 'image/tiff'
          : `image/${extension}`,
  };
}

@Injectable()
export class RecipeImagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly storage: RecipeImageStorage,
  ) {}

  async assertCanUse(
    user: AuthUser,
    url?: string | null,
    existingUrl?: string | null,
  ) {
    if (!url || url === existingUrl) return;
    if (!url.startsWith('/uploads/')) {
      if (/^\/images\/food\/[a-z0-9_-][a-z0-9_.-]*$/i.test(url)) return;
      throw new BadRequestException('Only uploaded recipe images are allowed');
    }
    const parsed = parsePath(url);
    if (url !== parsed.canonical)
      throw new NotFoundException('Image not found');
    const owned =
      parsed.id &&
      (await this.prisma.recipeImage.findFirst({
        where: { id: parsed.id, userId: user.sub },
      }));
    const draft =
      !owned &&
      (await this.prisma.recipeDraft.findFirst({
        where: { userId: user.sub, imageUrl: parsed.canonical },
        select: { id: true },
      }));
    if (!owned && !draft) throw new NotFoundException('Image not found');
  }

  async publicImage(path: string) {
    const parsed = parsePath(path);
    const dish = await this.prisma.dish.findFirst({
      where: { imageUrl: parsed.canonical },
      select: { id: true },
    });
    if (!dish) throw new NotFoundException('Image not found');
    return this.read(path, parsed);
  }

  async privateImage(user: AuthUser, path: string) {
    if (!user?.sub || user.isGuest)
      throw new NotFoundException('Image not found');
    const parsed = parsePath(path);
    const owned =
      parsed.id &&
      (await this.prisma.recipeImage.findFirst({
        where: { id: parsed.id, userId: user.sub },
        select: { id: true },
      }));
    const ownDraft =
      !owned &&
      (await this.prisma.recipeDraft.findFirst({
        where: { imageUrl: parsed.canonical, userId: user.sub },
        select: { id: true },
      }));
    if (!owned && !ownDraft) {
      const draft = await this.prisma.recipeDraft.findFirst({
        where: { imageUrl: parsed.canonical },
        select: { id: true },
      });
      if (!draft || !(await this.isModerator(user.sub))) {
        throw new NotFoundException('Image not found');
      }
    }
    return this.read(path, parsed);
  }

  private async isModerator(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, email: true },
    });
    const adminEmails = (this.config.get<string>('ADMIN_EMAILS') ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase());
    return Boolean(
      user &&
        (user.role === 'moderator' ||
          user.role === 'admin' ||
          adminEmails.includes(user.email.toLowerCase())),
    );
  }

  private async read(path: string, parsed: ReturnType<typeof parsePath>) {
    const record =
      parsed.id &&
      (await this.prisma.recipeImage.findUnique({
        where: { id: parsed.id },
        select: { storage: true },
      }));
    let storage: 'local' | 's3' = 'local';
    if (record) {
      if (record.storage !== 'local' && record.storage !== 's3') {
        throw new Error('Unsupported recipe image storage');
      }
      storage = record.storage;
    }
    try {
      const body = await this.storage.read(path, storage);
      return { body, type: parsed.type };
    } catch (error) {
      if (
        typeof error === 'object' &&
        error &&
        (('code' in error && error.code === 'ENOENT') ||
          ('name' in error && error.name === 'NoSuchKey'))
      ) {
        throw new NotFoundException('Image not found');
      }
      throw error;
    }
  }
}
