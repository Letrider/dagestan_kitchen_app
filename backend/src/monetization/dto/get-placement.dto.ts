import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class GetPlacementDto {
  @ApiPropertyOptional({ enum: ['ru', 'en', 'fr'], example: 'ru' })
  @IsOptional()
  @IsIn(['ru', 'en', 'fr'])
  lang?: 'ru' | 'en' | 'fr';

  @ApiPropertyOptional({ example: 'Чуду' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  categoryTitle?: string;

  @ApiPropertyOptional({ example: 'Чуду с картофелем' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  dishName?: string;
}
