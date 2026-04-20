import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthUser } from '../auth/auth-user.type';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthorsService } from './authors.service';
import { CreateRecipeDraftDto, UpdateRecipeDraftDto } from './dto/recipe-draft.dto';
import { ReviewRecipeDraftDto } from './dto/review-recipe-draft.dto';
import { UpsertAuthorProfileDto } from './dto/upsert-author-profile.dto';

type AuthenticatedRequest = Request & { user: AuthUser };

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
  @ApiOperation({ summary: 'List recipe drafts waiting for moderation' })
  listModerationQueue(
    @Req() req: AuthenticatedRequest,
    @Query('status') status?: string,
  ) {
    return this.authorsService.listModerationQueue(req.user, status);
  }

  @Post('moderation/:draftId/review')
  @ApiOperation({ summary: 'Review recipe draft as moderator' })
  reviewDraft(
    @Req() req: AuthenticatedRequest,
    @Param('draftId') draftId: string,
    @Body() dto: ReviewRecipeDraftDto,
  ) {
    return this.authorsService.reviewDraft(req.user, draftId, dto);
  }
}
