import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../common/prisma.service';
import { AuthUser } from './auth-user.type';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not set');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: AuthUser): Promise<AuthUser> {
    if (payload.isGuest && payload.sub) {
      const existingGuest = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true },
      });

      if (!existingGuest) {
        const normalizedGuestId = payload.sub.replace(/[^a-zA-Z0-9_-]/g, '_');

        await this.prisma.user.create({
          data: {
            id: payload.sub,
            email: `${normalizedGuestId}@guest.local`,
            password: '',
          },
        });
      }
    }

    return payload;
  }
}
