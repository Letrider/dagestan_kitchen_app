import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class ReviewRecipeDraftDto {
  @ApiProperty({
    enum: ['approved', 'needs_changes', 'rejected'],
    example: 'approved',
  })
  @IsIn(['approved', 'needs_changes', 'rejected'])
  action!: 'approved' | 'needs_changes' | 'rejected';

  @ApiPropertyOptional({ example: 'Добавьте точное время для каждого шага.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
