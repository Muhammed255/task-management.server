import { applyDecorators, UseGuards, UseInterceptors } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth } from "@nestjs/swagger";
import { AccessTokenInterceptor } from "../interceptors/access-token.interceptor";
import { JwtAuthGuard } from "src/modules/auth/guards/jwt.guard";
import { RolesGuard } from "src/modules/auth/strategies/roles.guard";
import { Roles } from "src/database/entity/roles.decorator";
import { UserRole } from "../enums/user-role.enum";


export function AuthMember() {
  return applyDecorators(
    UseInterceptors(AccessTokenInterceptor),
    ApiBearerAuth('access-token'),
    Roles(UserRole.USER),
    UseGuards(JwtAuthGuard, RolesGuard),
  )
}