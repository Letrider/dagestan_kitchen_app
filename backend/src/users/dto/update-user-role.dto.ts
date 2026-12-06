import { IsIn } from 'class-validator';
import { USER_ROLES, UserRole } from '../../auth/role';

export class UpdateUserRoleDto {
  @IsIn(USER_ROLES)
  role: UserRole;
}
