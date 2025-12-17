import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/database/entity/roles.decorator';
import { UserRole } from 'src/core/enums/user-role.enum';

@Injectable()
export class AdminRolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();        
    if(!requiredRoles.some((role) => role.includes(user.userType)))
      throw new BadRequestException("You Don't Have Permision")
    return requiredRoles.some((role) => role.includes(user.userType));
  }
}
