import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt.guard';
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  UpdateProfileDto,
  ChangePasswordDto,
} from '../../dto/auth.dto';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Register a new user
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 409,
    description: 'Email or username already exists',
  })
  async register(@Body() registerDto: RegisterDto): Promise<{message: string, result: AuthResponseDto}> {
    const result = await this.authService.register(registerDto);
    return {message: 'User successfully registered', result};
  }

  /**
   * Login user
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user and get JWT token' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'User successfully logged in',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(@Body() loginDto: LoginDto): Promise<{message: string, result: AuthResponseDto}> {
    const result = await this.authService.login(loginDto);
    return {message: 'User successfully logged in', result};
  }

  /**
   * Get current user profile
   */
  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  @AuthMember()
  async getProfile(@Request() req) {
    console.log('AuthController - getProfile - User:', req.user);
    const result = await this.authService.getProfile(req.user.userId);
    return {message: 'User profile fetched successfully', result};
  }

  /**
   * Update user profile
   */
  @Put('profile')
  @AuthMember()
  @ApiOperation({ summary: 'Update user profile' })
  @ApiBody({ type: UpdateProfileDto })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async updateProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const result = await this.authService.updateProfile(req.user.userId, updateProfileDto);
    return {message: 'User profile updated successfully', result};
  }

  /**
   * Change password
   */
  @Put('change-password')
  @AuthMember()
  @ApiOperation({ summary: 'Change user password' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid current password or token',
  })
  async changePassword(
    @Request() req,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const result = await this.authService.changePassword(req.user.userId, changePasswordDto);
    return { message: 'Password changed successfully', result };
  }

  /**
   * Logout (client-side token removal)
   * Note: JWT tokens are stateless, so logout is handled client-side by removing the token
   */
  @Post('logout')
  @AuthMember()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout user',
    description:
      'JWT tokens are stateless. Client should remove the token from storage.',
  })
  @ApiResponse({
    status: 200,
    description: 'Logout successful (remove token from client)',
  })
  async logout() {
    return {
      message:
        'Logout successful. Please remove the token from client storage.',
    };
  }
}
