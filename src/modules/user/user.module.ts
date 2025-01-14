import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskManager } from 'src/database/entity/task-manager.entity';
import { Task } from 'src/database/entity/task.entity';
import { User } from 'src/database/entity/user.entity';
import { TaskManagerService } from '../task-manager/task-manager.service';
import { TaskService } from '../task/task.service';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
	imports: [TypeOrmModule.forFeature([User, Task, TaskManager])],
  controllers: [UserController],
  providers: [TaskService, UserService, TaskManagerService],
})
export class UserModule {}
