import {
  Patch,
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthUser } from '../auth/auth-user.type';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { GetPlacementDto } from './dto/get-placement.dto';
import { ListMonetizationCampaignsDto } from './dto/list-monetization-campaigns.dto';
import { TrackMonetizationEventDto } from './dto/track-monetization-event.dto';
import { UpsertMonetizationCampaignDto } from './dto/upsert-monetization-campaign.dto';
import {
  isMonetizationPlacementId,
  MonetizationPlacementId,
} from './monetization.types';
import { MonetizationService } from './monetization.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('monetization')
@ApiTags('monetization')
export class MonetizationController {
  constructor(private readonly monetizationService: MonetizationService) {}

  @Get('placements/:placementId')
  @ApiOperation({ summary: 'Get monetization card for a placement' })
  async getPlacement(
    @Param('placementId') placementId: string,
    @Query() query: GetPlacementDto,
  ) {
    if (!isMonetizationPlacementId(placementId)) {
      throw new BadRequestException('Unsupported placementId');
    }

    return this.monetizationService.getPlacement(
      placementId as MonetizationPlacementId,
      query,
    );
  }

  @Post('events')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Track monetization impression or click' })
  async trackEvent(@Body() body: TrackMonetizationEventDto) {
    await this.monetizationService.trackEvent(body);
  }

  @Get('admin/campaigns')
  @UseGuards(JwtAuthGuard)
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List monetization campaigns for admins' })
  listCampaigns(
    @Req() req: AuthenticatedRequest,
    @Query() query: ListMonetizationCampaignsDto,
  ) {
    return this.monetizationService.listCampaigns(req.user, query);
  }

  @Post('admin/campaigns')
  @UseGuards(JwtAuthGuard)
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create monetization campaign as admin' })
  createCampaign(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpsertMonetizationCampaignDto,
  ) {
    return this.monetizationService.createCampaign(req.user, dto);
  }

  @Patch('admin/campaigns/:campaignId')
  @UseGuards(JwtAuthGuard)
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update monetization campaign as admin' })
  updateCampaign(
    @Req() req: AuthenticatedRequest,
    @Param('campaignId') campaignId: string,
    @Body() dto: UpsertMonetizationCampaignDto,
  ) {
    return this.monetizationService.updateCampaign(req.user, campaignId, dto);
  }
}
