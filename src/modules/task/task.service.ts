import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from 'src/database/entity/task.entity';
import { CreateTaskDto } from 'src/dto/task.dto';
import { Repository } from 'typeorm';
import { TaskManagerService } from '../task-manager/task-manager.service';
import { UserService } from '../user/user.service';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
		private userService: UserService,
		private taskManagerService: TaskManagerService
  ) {}

  async createTask(createTaskDto: CreateTaskDto): Promise<Task> {
    const { title, description, dueDate, status, assignedToId, taskManagerId } = createTaskDto;
    if (!title || !description || !dueDate || !status || !assignedToId || !taskManagerId) {
      throw new BadRequestException('All fields are required');
    }

		const assignedTo = await this.userService.findUserById(assignedToId)
		const taskManager = await this.taskManagerService.getTaskManager(taskManagerId)
    const task = new Task();
    task.title = title;
    task.description = description;
    task.dueDate = dueDate;
    task.status = status;
    task.assignedTo = assignedTo;
    task.taskManager = taskManager;
    return await this.taskRepository.save(task);
  }
}
