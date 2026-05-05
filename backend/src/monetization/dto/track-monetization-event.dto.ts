import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';
import {
  MONETIZATION_CAMPAIGN_TYPES,
  MONETIZATION_EVENT_TYPES,
  MONETIZATION_PLACEMENTS,
} from '../monetization.types';

export class TrackMonetizationEventDto {
  @ApiProperty({ enum: MONETIZATION_PLACEMENTS, example: 'home_feed' })
  @IsIn(MONETIZATION_PLACEMENTS)
  placementId!: (typeof MONETIZATION_PLACEMENTS)[number];

  @ApiProperty({ enum: MONETIZATION_EVENT_TYPES, example: 'impression' })
  @IsIn(MONETIZATION_EVENT_TYPES)
  eventType!: (typeof MONETIZATION_EVENT_TYPES)[number];

  @ApiPropertyOptional({ example: 'house-home-feed' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  campaignId?: string;

  @ApiPropertyOptional({ enum: MONETIZATION_CAMPAIGN_TYPES, example: 'house' })
  @IsOptional()
  @IsIn(MONETIZATION_CAMPAIGN_TYPES)
  campaignType?: (typeof MONETIZATION_CAMPAIGN_TYPES)[number];

  @ApiPropertyOptional({ example: 'kebab' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  dishId?: string;

  @ApiPropertyOptional({ example: 'Dagestan Kitchen Guide' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  sponsorName?: string;

  @ApiPropertyOptional({ example: 'https://example.com/offer' })
  @IsOptional()
  @IsUrl({ require_protocol: true })
  ctaUrl?: string;
}
