import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class FavoriteDto {
  @ApiProperty({ example: 'kebab' })
  @IsString()
  @IsNotEmpty()
  dishId!: string;
}
