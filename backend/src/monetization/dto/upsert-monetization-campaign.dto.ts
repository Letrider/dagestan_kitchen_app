import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  MONETIZATION_CAMPAIGN_TYPES,
  MONETIZATION_PLACEMENTS,
  MONETIZATION_TONES,
  MONETIZATION_VARIANTS,
} from '../monetization.types';

export class UpsertMonetizationCampaignDto {
  @ApiProperty({ enum: MONETIZATION_PLACEMENTS, example: 'home_feed' })
  @IsIn(MONETIZATION_PLACEMENTS)
  placementId!: (typeof MONETIZATION_PLACEMENTS)[number];

  @ApiProperty({ enum: MONETIZATION_CAMPAIGN_TYPES, example: 'direct' })
  @IsIn(MONETIZATION_CAMPAIGN_TYPES)
  campaignType!: (typeof MONETIZATION_CAMPAIGN_TYPES)[number];

  @ApiProperty({ example: 'Ресторан Горянка' })
  @IsString()
  @MaxLength(120)
  sponsorName!: string;

  @ApiProperty({ example: 'Лучшее чуду рядом' })
  @IsString()
  @MaxLength(160)
  title!: string;

  @ApiProperty({ example: 'Попробуйте авторское чуду в пяти минутах от вас.' })
  @IsString()
  @MaxLength(800)
  description!: string;

  @ApiPropertyOptional({
    example: 'Партнерская интеграция для туристов и локальных гидов.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  meta?: string;

  @ApiPropertyOptional({ example: 'Открыть маршрут' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  ctaLabel?: string;

  @ApiPropertyOptional({ example: '/dish-list/filtered?mustTry=true' })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  ctaUrl?: string;

  @ApiProperty({ example: '/images/food/chudu-full.png' })
  @IsString()
  @MaxLength(400)
  imageUrl!: string;

  @ApiPropertyOptional({ enum: MONETIZATION_TONES, example: 'sunset' })
  @IsOptional()
  @IsIn(MONETIZATION_TONES)
  tone?: (typeof MONETIZATION_TONES)[number];

  @ApiPropertyOptional({ enum: MONETIZATION_VARIANTS, example: 'feed' })
  @IsOptional()
  @IsIn(MONETIZATION_VARIANTS)
  variant?: (typeof MONETIZATION_VARIANTS)[number];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  fullSpan?: boolean;

  @ApiPropertyOptional({ type: [String], example: ['Chudu'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  categories?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Makhachkala'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  cities?: string[];

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  priority?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: '2026-05-07T09:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  startsAt?: Date;

  @ApiPropertyOptional({ example: '2026-06-01T21:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  endsAt?: Date;
}
