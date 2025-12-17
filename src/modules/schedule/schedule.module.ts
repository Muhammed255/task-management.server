import { Module } from '@nestjs/common';
import { TaskModule } from '../task/task.module';
import { NotificationModule } from '../notification/notification.module';
import { ScheduleService } from './schedule.service';
import { JwtModule } from '@nestjs/jwt';
import { configService } from 'src/config/config.service';

@Module({
  imports: [
    TaskModule, // To access TaskService
    NotificationModule, // To access NotificationService
    JwtModule.register({
      secret: configService.jwtSecret,
      signOptions: { expiresIn: configService.jwtExpiration },
    }),
  ],
  providers: [ScheduleService],
})
export class ScheduleModule {}