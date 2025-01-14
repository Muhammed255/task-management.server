import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateTaskDto, TaskDto } from 'src/dto/task.dto';
import { TaskService } from './task.service';

@Controller('tasks')
@ApiTags("Task")
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async createTask(@Body() createTaskDto: CreateTaskDto): Promise<TaskDto> {
    return await this.taskService.createTask(createTaskDto);
  }
}
