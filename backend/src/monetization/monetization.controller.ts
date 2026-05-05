import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetPlacementDto } from './dto/get-placement.dto';
import { TrackMonetizationEventDto } from './dto/track-monetization-event.dto';
import {
  isMonetizationPlacementId,
  MonetizationPlacementId,
} from './monetization.types';
import { MonetizationService } from './monetization.service';

@Controller('monetization')
@ApiTags('monetization')
export class MonetizationController {
  constructor(private readonly monetizationService: MonetizationService) {}

  @Get('placements/:placementId')
  @ApiOperation({ summary: 'Get monetization card for a placement' })
  getPlacement(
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
}
