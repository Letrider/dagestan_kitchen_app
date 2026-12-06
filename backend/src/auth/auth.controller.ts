import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { AuthUser } from './auth-user.type';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { RegisterCredentialsDto } from './dto/register-credentials.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register user by email/password' })
  register(@Body() dto: RegisterCredentialsDto) {
    return this.authService.register(
      dto.email,
      dto.password,
      dto.name,
      dto.city,
    );
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Login user by email/password' })
  login(@Body() dto: AuthCredentialsDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @Post('guest')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Issue guest JWT token' })
  guest() {
    return this.authService.issueGuestToken();
  }

  @Get('cities')
  @ApiOperation({ summary: 'Search cities for registration suggestions' })
  cities(@Query('q') query = '') {
    return this.authService.searchCities(query);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile by JWT token' })
  me(@Req() req: AuthenticatedRequest) {
    return this.authService.getCurrentUser(req.user.sub);
  }
}
