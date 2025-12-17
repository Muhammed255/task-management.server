import { applyDecorators, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AccessTokenInterceptor } from '../interceptors/access-token.interceptor';
import { UserRole } from 'src/core/enums/user-role.enum';
import { Roles } from 'src/database/entity/roles.decorator';
import { AdminRolesGuard } from 'src/modules/auth/guards/adminRole.guard';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';

export function AuthAdmin() {
  return applyDecorators(
    ApiBearerAuth('access-token'),
    UseInterceptors(AccessTokenInterceptor),
    Roles(UserRole.ADMIN),
    UseGuards(JwtAuthGuard, AdminRolesGuard),
  );
}
