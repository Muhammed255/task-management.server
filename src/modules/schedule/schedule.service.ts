import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TaskService } from '../task/task.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class ScheduleService {
  private readonly logger = new Logger(ScheduleService.name);

  constructor(
    private readonly taskService: TaskService,
    private readonly notificationService: NotificationService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async handleDeadlineReminders() {
    this.logger.log('Running daily check for upcoming task deadlines...');

    try {
      // Get tasks due in the next 24 hours
      const upcomingTasks = await this.taskService.getUpcomingTasks(1);

      if (upcomingTasks.length === 0) {
        this.logger.log('No upcoming task deadlines found.');
        return;
      }

      for (const task of upcomingTasks) {
        if (task.assignedTo) {
          await this.notificationService.notifyTaskDeadline(
            task.assignedTo.id,
            task.title,
            task.id,
            task.dueDate,
          );
        }
      }
      this.logger.log(`Sent ${upcomingTasks.length} deadline reminder(s).`);
    } catch (error) {
      this.logger.error('Failed to process deadline reminders', error.stack);
    }
  }
}