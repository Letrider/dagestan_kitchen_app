import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AuthCredentialsDto } from './auth-credentials.dto';

export class RegisterCredentialsDto extends AuthCredentialsDto {
  @ApiProperty({ example: 'Амина' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiProperty({ example: 'Махачкала' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  city!: string;
}
