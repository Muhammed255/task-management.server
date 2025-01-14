import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskManager } from 'src/database/entity/task-manager.entity';
import { Task } from 'src/database/entity/task.entity';
import { User } from 'src/database/entity/user.entity';
import { TaskService } from '../task/task.service';
import { UserService } from '../user/user.service';
import { TaskManagerController } from './task-manager.controller';
import { TaskManagerService } from './task-manager.service';

@Module({
	imports: [TypeOrmModule.forFeature([TaskManager, Task, User])],
  controllers: [TaskManagerController],
  providers: [TaskService, UserService, TaskManagerService],
})
export class TaskManagerModule {}
