import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { AuthUser } from '../auth/auth-user.type';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthorsService } from './authors.service';
import {
  CreateRecipeDraftDto,
  UpdateRecipeDraftDto,
} from './dto/recipe-draft.dto';
import { ReviewRecipeDraftDto } from './dto/review-recipe-draft.dto';
import { UpsertAuthorProfileDto } from './dto/upsert-author-profile.dto';
import { RegisterAuthorDto } from './dto/register-author.dto';
import { ListModerationQueueDto } from './dto/list-moderation-queue.dto';

type AuthenticatedRequest = Request & { user: AuthUser };
type UploadedRecipeImage = {
  filename: string;
  mimetype: string;
  size: number;
};

const uploadDestination = join(process.cwd(), 'uploads', 'authors');
mkdirSync(uploadDestination, { recursive: true });

const imageStorage = diskStorage({
  destination: uploadDestination,
  filename: (_req, file, callback) => {
    const extension = extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    callback(null, safeName);
  },
});

@Controller('authors')
@ApiTags('authors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current author profile with drafts' })
  getMe(@Req() req: AuthenticatedRequest) {
    return this.authorsService.getMe(req.user);
  }

  @Post('profile')
  @ApiOperation({ summary: 'Create or update current author profile' })
  upsertProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpsertAuthorProfileDto,
  ) {
    return this.authorsService.upsertProfile(req.user, dto);
  }

  @Get('display-name-availability')
  @ApiOperation({
    summary: 'Check whether an author display name is available',
  })
  checkDisplayNameAvailability(@Query('displayName') displayName?: string) {
    return this.authorsService.checkDisplayNameAvailability(displayName);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register current user as an author once' })
  registerAuthor(
    @Req() req: AuthenticatedRequest,
    @Body() dto: RegisterAuthorDto,
  ) {
    return this.authorsService.registerAuthor(req.user, dto);
  }

  @Get('drafts')
  @ApiOperation({ summary: 'List current author recipe drafts' })
  listDrafts(@Req() req: AuthenticatedRequest) {
    return this.authorsService.listDrafts(req.user);
  }

  @Post('drafts')
  @ApiOperation({ summary: 'Create recipe draft' })
  createDraft(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateRecipeDraftDto,
  ) {
    return this.authorsService.createDraft(req.user, dto);
  }

  @Post('uploads/image')
  @ApiOperation({ summary: 'Upload recipe image' })
  @UseInterceptors(
    FileInterceptor('image', {
      storage: imageStorage,
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          callback(new Error('Only image uploads are allowed'), false);
          return;
        }

        callback(null, true);
      },
    }),
  )
  uploadImage(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file?: UploadedRecipeImage,
  ) {
    return this.authorsService.uploadImage(req.user, file);
  }

  @Get('drafts/:draftId')
  @ApiOperation({ summary: 'Get current author recipe draft' })
  getDraft(
    @Req() req: AuthenticatedRequest,
    @Param('draftId') draftId: string,
  ) {
    return this.authorsService.getDraft(req.user, draftId);
  }

  @Patch('drafts/:draftId')
  @ApiOperation({ summary: 'Update recipe draft' })
  updateDraft(
    @Req() req: AuthenticatedRequest,
    @Param('draftId') draftId: string,
    @Body() dto: UpdateRecipeDraftDto,
  ) {
    return this.authorsService.updateDraft(req.user, draftId, dto);
  }

  @Post('drafts/:draftId/submit')
  @ApiOperation({ summary: 'Submit recipe draft for moderation' })
  submitDraft(
    @Req() req: AuthenticatedRequest,
    @Param('draftId') draftId: string,
  ) {
    return this.authorsService.submitDraft(req.user, draftId);
  }

  @Get('moderation/queue')
  @Roles('moderator', 'admin')
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'List recipe drafts waiting for moderation' })
  listModerationQueue(
    @Req() req: AuthenticatedRequest,
    @Query() query: ListModerationQueueDto,
  ) {
    return this.authorsService.listModerationQueue(req.user, query);
  }

  @Post('moderation/:draftId/review')
  @Roles('moderator', 'admin')
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Review recipe draft as moderator' })
  reviewDraft(
    @Req() req: AuthenticatedRequest,
    @Param('draftId') draftId: string,
    @Body() dto: ReviewRecipeDraftDto,
  ) {
    return this.authorsService.reviewDraft(req.user, draftId, dto);
  }
}
