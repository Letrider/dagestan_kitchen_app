import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterAuthorDto {
  @ApiProperty({ example: 'Фатима Магомедова' })
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  displayName: string;

  @ApiPropertyOptional({ example: 'Готовлю по семейным рецептам.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;
}
