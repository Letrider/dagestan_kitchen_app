import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const MODERATION_STATUSES = [
  'pending_review',
  'needs_changes',
  'approved',
  'rejected',
] as const;

export class ListModerationQueueDto {
  @ApiPropertyOptional({ enum: MODERATION_STATUSES, example: 'pending_review' })
  @IsOptional()
  @IsIn(MODERATION_STATUSES)
  status?: (typeof MODERATION_STATUSES)[number];

  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @ApiPropertyOptional({
    example: 'чуду Амина 06.12.2026',
    description:
      'Space-separated name or author terms and optional UTC date (DD.MM.YYYY or YYYY-MM-DD).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  query?: string;
}
