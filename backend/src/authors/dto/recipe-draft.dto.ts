import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateRecipeDraftDto {
  @ApiProperty({ example: 'Чуду с зеленью от бабушки' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: ['чуду', 'зелень'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @IsString({ each: true })
  categories?: string[];

  @ApiPropertyOptional({ example: 45 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  time?: number;

  @ApiPropertyOptional({ example: 'Chudu_FULL' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  imgClass?: string;

  @ApiPropertyOptional({ example: '/images/food/chudu-full.png' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'Тонкое чуду с ароматной зеленью.' })
  @IsOptional()
  @IsString()
  @MaxLength(1200)
  info?: string;

  @ApiPropertyOptional({ example: ['Замесите тесто.', 'Подготовьте начинку.'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @IsString({ each: true })
  steps?: string[];

  @ApiPropertyOptional({ example: [600, 900] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @IsInt({ each: true })
  @Min(1, { each: true })
  stepSeconds?: number[];

  @ApiPropertyOptional({ example: ['Мука - 400 г', 'Зелень - 300 г'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(80)
  @IsString({ each: true })
  ingredients?: string[];

  @ApiPropertyOptional({ example: 'Можно чуду с зеленью?' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  orderPhraseRu?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  persons?: number;

  @ApiPropertyOptional({ example: '4 порции' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  size?: string;

  @ApiPropertyOptional({
    example: {
      en: { name: 'Herb chudu', info: 'Thin flatbread with herbs.' },
      fr: { name: 'Chudu aux herbes' },
    },
  })
  @IsOptional()
  @IsObject()
  translations?: Record<string, unknown>;
}

export class UpdateRecipeDraftDto extends CreateRecipeDraftDto {
  @IsOptional()
  name!: string;
}
