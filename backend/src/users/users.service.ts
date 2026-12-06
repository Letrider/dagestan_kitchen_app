import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AuthUser } from '../auth/auth-user.type';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  listUsers() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, role: true },
      orderBy: { email: 'asc' },
    });
  }

  async updateRole(actor: AuthUser, userId: string, dto: UpdateUserRoleDto) {
    if (actor.sub === userId && dto.role !== 'admin') {
      throw new BadRequestException(
        'Administrators cannot remove their own admin role',
      );
    }

    const updated = await this.prisma.user
      .update({
        where: { id: userId },
        data: { role: dto.role },
        select: { id: true, email: true, role: true },
      })
      .catch((error: { code?: string }) => {
        if (error.code === 'P2025') {
          throw new NotFoundException('User not found');
        }
        throw error;
      });

    return updated;
  }
}
