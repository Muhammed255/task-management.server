import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TaskManager } from 'src/database/entity/task-manager.entity';
import { CreateTaskManagerDto } from 'src/dto/task-manager.dto';
import { Repository } from 'typeorm';

@Injectable()
export class TaskManagerService {
  constructor(
    @InjectRepository(TaskManager)
    private readonly taskManagerRepository: Repository<TaskManager>,
  ) {}

  async createTaskManager(createTaskManagerDto: CreateTaskManagerDto): Promise<TaskManager> {
    const { name } = createTaskManagerDto;
    if (!name) {
      throw new BadRequestException('Name is required');
    }
    const taskManager = new TaskManager();
    taskManager.name = name;
    return await this.taskManagerRepository.save(taskManager);
  }

  async getTaskManager(id: number): Promise<TaskManager> {
		const taskManager = await this.taskManagerRepository.findOne({where: {id}});
		if(!taskManager) {
			throw new NotFoundException("No task manager found!")
		}
    return taskManager
  }
}
