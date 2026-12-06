import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PrismaService } from '../common/prisma.service';
import { AuthUser } from './auth-user.type';
import { ROLES_KEY } from './roles.decorator';
import { UserRole } from './role';

type AuthenticatedRequest = Request & { user: AuthUser };

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;
    if (!user?.sub || user.isGuest) {
      throw new ForbiddenException('Registered user access required');
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { email: true, role: true },
    });
    const adminEmails = new Set(
      this.configService
        .get<string>('ADMIN_EMAILS')
        ?.split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean) ?? [],
    );
    const role: UserRole =
      dbUser?.role === 'admin' ||
      adminEmails.has((dbUser?.email ?? '').toLowerCase())
        ? 'admin'
        : (dbUser?.role as UserRole);

    if (!requiredRoles.includes(role)) {
      throw new ForbiddenException('Insufficient role');
    }

    return true;
  }
}
