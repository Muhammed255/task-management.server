import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  UseGuards,
  ParseIntPipe,
  Request,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { NotificationDto } from 'src/dto/notification.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';

@Controller('notifications')
@ApiTags('Notifications')
@AuthMember()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('list')
  @ApiOperation({ summary: 'Get all notifications for current user' })
  @ApiResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
    type: [NotificationDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserNotifications(
    @Request() req,
  ): Promise<{ message: string; result: NotificationDto[] }> {
    const userId = req.user.userId; // Assuming JWT payload contains userId
    const notifications =
      await this.notificationService.getUserNotifications(userId);
    return {
      message: 'Notifications retrieved successfully',
      result: notifications,
    };
  }

  @Get('list/unread')
  @ApiOperation({ summary: 'Get unread notifications for current user' })
  @ApiResponse({
    status: 200,
    description: 'Unread notifications retrieved successfully',
    type: [NotificationDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUnreadNotifications(
    @Request() req,
  ): Promise<{ message: string; result: NotificationDto[] }> {
    const userId = req.user.userId;
    const notifications =
      await this.notificationService.getUnreadNotifications(userId);
    return {
      message: 'Unread notifications retrieved successfully',
      result: notifications,
    };
  }

  @Put('read/:id')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({
    status: 200,
    description: 'Notification marked as read',
    type: NotificationDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ): Promise<{ message: string; result: NotificationDto }> {
    const userId = req.user.userId;
    const notification = await this.notificationService.markAsRead(id, userId);
    return { message: 'Notification marked as read', result: notification };
  }

  @Put('read/all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({
    status: 200,
    description: 'All notifications marked as read',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async markAllAsRead(@Request() req): Promise<{ message: string }> {
    const userId = req.user.userId;
    await this.notificationService.markAllAsRead(userId);
    return { message: 'All notifications marked as read' };
  }

  @Delete('delete/:id')
  @ApiOperation({ summary: 'Delete notification' })
  @ApiResponse({
    status: 200,
    description: 'Notification deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async deleteNotification(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ): Promise<{ message: string }> {
    const userId = req.user.userId;
    await this.notificationService.deleteNotification(id, userId);
    return { message: 'Notification deleted successfully' };
  }
}
