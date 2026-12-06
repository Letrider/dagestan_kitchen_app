import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  MONETIZATION_CAMPAIGN_TYPES,
  MONETIZATION_PLACEMENTS,
} from '../monetization.types';

const toBoolean = ({ value }: { value: unknown }) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    if (value === 'true') {
      return true;
    }

    if (value === 'false') {
      return false;
    }
  }

  return value;
};

export class ListMonetizationCampaignsDto {
  @ApiPropertyOptional({ enum: MONETIZATION_PLACEMENTS, example: 'home_feed' })
  @IsOptional()
  @IsIn(MONETIZATION_PLACEMENTS)
  placementId?: (typeof MONETIZATION_PLACEMENTS)[number];

  @ApiPropertyOptional({ enum: MONETIZATION_CAMPAIGN_TYPES, example: 'direct' })
  @IsOptional()
  @IsIn(MONETIZATION_CAMPAIGN_TYPES)
  campaignType?: (typeof MONETIZATION_CAMPAIGN_TYPES)[number];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'тур' })
  @IsOptional()
  @Type(() => String)
  @IsString()
  @MaxLength(120)
  query?: string;
}
