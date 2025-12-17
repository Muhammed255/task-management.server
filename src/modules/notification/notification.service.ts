import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Notification } from 'src/database/entity/notification.entity';
import { User } from 'src/database/entity/user.entity';
import {
  CreateNotificationDto,
  UpdateNotificationDto,
  NotificationDto,
} from 'src/dto/notification.dto';
import { NotificationType } from 'src/core/enums';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createNotification(
    createNotificationDto: CreateNotificationDto,
  ): Promise<NotificationDto> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: createNotificationDto.userId },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const notification = this.notificationRepository.create({
        type: createNotificationDto.type,
        title: createNotificationDto.title,
        message: createNotificationDto.message,
        link: createNotificationDto.link,
        user,
      });

      const savedNotification = await this.notificationRepository.save(notification);
      return this.mapToDto(savedNotification);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create notification');
    }
  }

  async getUserNotifications(userId: number): Promise<NotificationDto[]> {
    try {
      const notifications = await this.notificationRepository.find({
        where: { user: { id: userId } },
        order: { createdAt: 'DESC' },
      });

      return notifications.map((notification) => this.mapToDto(notification));
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch notifications');
    }
  }

  async getUnreadNotifications(userId: number): Promise<NotificationDto[]> {
    try {
      const unreadNotifications = await this.notificationRepository.find({
        where: { user: { id: userId }, isRead: false },
        order: { createdAt: 'DESC' },
      });

      return unreadNotifications.map((notification) => this.mapToDto(notification));
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch unread notifications');
    }
  }

  async markAsRead(id: number, userId: number): Promise<NotificationDto> {
    try {
      const notification = await this.notificationRepository.findOne({
        where: { id, user: { id: userId } },
      });

      if (!notification) {
        throw new NotFoundException(`Notification with ID ${id} not found`);
      }

      notification.isRead = true;
      const updatedNotification = await this.notificationRepository.save(notification);
      return this.mapToDto(updatedNotification);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to mark notification as read');
    }
  }

  async markAllAsRead(userId: number): Promise<boolean> {
    try {
      await this.notificationRepository.update(
        { user: { id: userId }, isRead: false },
        { isRead: true },
      );

      return true
    } catch (error) {
      throw new InternalServerErrorException('Failed to mark all notifications as read');
    }
  }

  async deleteNotification(id: number, userId: number): Promise<boolean> {
    try {
      const result = await this.notificationRepository.delete({
        id,
        user: { id: userId },
      });

      if (result.affected === 0) {
        throw new NotFoundException(`Notification with ID ${id} not found`);
      }
      return true;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete notification');
    }
  }

  // Helper methods for creating specific notification types
  async notifyTaskAssignment(
    userId: number,
    taskTitle: string,
    taskId: number,
  ): Promise<NotificationDto> {
    return await this.createNotification({
      userId,
      type: NotificationType.TASK_ASSIGNED,
      title: 'New Task Assigned',
      message: `You have been assigned to task: ${taskTitle}`,
      link: `/tasks/${taskId}`,
    });
  }

  async notifyTaskDeadline(
    userId: number,
    taskTitle: string,
    taskId: number,
    dueDate: Date,
  ): Promise<NotificationDto> {
    return await this.createNotification({
      userId,
      type: NotificationType.TASK_DEADLINE,
      title: 'Task Deadline Approaching',
      message: `Task "${taskTitle}" is due on ${dueDate.toLocaleDateString()}`,
      link: `/tasks/${taskId}`,
    });
  }

  async notifyTaskOverdue(
    userId: number,
    taskTitle: string,
    taskId: number,
  ): Promise<NotificationDto> {
    return await this.createNotification({
      userId,
      type: NotificationType.TASK_OVERDUE,
      title: 'Task Overdue',
      message: `Task "${taskTitle}" is overdue`,
      link: `/tasks/${taskId}`,
    });
  }

  async notifyProjectUpdate(
    userId: number,
    projectName: string,
    projectId: number,
    updateMessage: string,
  ): Promise<NotificationDto> {
    return await this.createNotification({
      userId,
      type: NotificationType.PROJECT_UPDATE,
      title: 'Project Update',
      message: `${projectName}: ${updateMessage}`,
      link: `/projects/${projectId}`,
    });
  }

  async notifyBudgetAlert(
    userId: number,
    projectName: string,
    projectId: number,
    message: string,
  ): Promise<NotificationDto> {
    return await this.createNotification({
      userId,
      type: NotificationType.BUDGET_ALERT,
      title: 'Budget Alert',
      message: `${projectName}: ${message}`,
      link: `/projects/${projectId}/budget`,
    });
  }

  async notifyRiskAlert(
    userId: number,
    projectName: string,
    projectId: number,
    riskLevel: string,
  ): Promise<NotificationDto> {
    return await this.createNotification({
      userId,
      type: NotificationType.RISK_ALERT,
      title: 'Risk Alert',
      message: `${projectName} has been marked as ${riskLevel} risk`,
      link: `/projects/${projectId}/risk-assessment`,
    });
  }

  // Scheduled task to check for upcoming deadlines
  async checkUpcomingDeadlines(): Promise<void> {
    // This method should be called by a scheduled task
    // Implementation would check for tasks due in the next 24 hours
    // and create notifications for assigned users
  }

  private mapToDto(notification: Notification): NotificationDto {
    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      isRead: notification.isRead,
      link: notification.link,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
      userId: notification.user?.id,
    };
  }
}
