import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateTaskManagerDto, TaskManagerDto } from 'src/dto/task-manager.dto';
import { JwtAuthGuard } from 'src/strategies/jwt.guard';
import { TaskManagerService } from './task-manager.service';

@Controller('task-managers')
@ApiTags("Task-Management")
export class TaskManagerController {
  constructor(private readonly taskManagerService: TaskManagerService) {}

  @Post()
	@UseGuards(JwtAuthGuard)
  async createTaskManager(@Body() createTaskManagerDto: CreateTaskManagerDto): Promise<TaskManagerDto> {
    return await this.taskManagerService.createTaskManager(createTaskManagerDto);
  }

  @Get(':id')
	@UseGuards(JwtAuthGuard)
  async getTaskManager(@Param('id') id: number): Promise<TaskManagerDto> {
    return await this.taskManagerService.getTaskManager(id);
  }
}
