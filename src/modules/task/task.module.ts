import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskManager } from 'src/database/entity/task-manager.entity';
import { Task } from 'src/database/entity/task.entity';
import { User } from 'src/database/entity/user.entity';
import { TaskManagerService } from '../task-manager/task-manager.service';
import { UserService } from '../user/user.service';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';

@Module({
	imports: [TypeOrmModule.forFeature([Task, User, TaskManager])],
  controllers: [TaskController],
  providers: [TaskService, UserService, TaskManagerService],
})
export class TaskModule {}
