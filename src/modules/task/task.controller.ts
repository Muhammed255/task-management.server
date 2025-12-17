import { Body, Controller, Post, Get, Put, Delete, Param, Query, UseGuards, ParseIntPipe, HttpCode, HttpStatus, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CreateTaskDto, TaskDto, UpdateTaskDto } from 'src/dto/task.dto';
import { TaskService } from './task.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { TaskStatus } from '../../core/enums/task-status.enum';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';

@Controller('tasks')
@ApiTags("Task")
@AuthMember()
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  /**
   * Create a new task
   */
  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async createTask(@Body() createTaskDto: CreateTaskDto): Promise<{ message: string; result: TaskDto }> {
    const result = await this.taskService.createTask(createTaskDto);
    return { message: 'Task created successfully', result };
  }

  /**
   * Get all tasks with optional filters
   */
  @Get('list')
  @ApiOperation({ summary: 'Get all tasks with optional filters' })
  @ApiQuery({ name: 'status', enum: TaskStatus, required: false, description: 'Filter by task status' })
  @ApiQuery({ name: 'assignedToId', type: Number, required: false, description: 'Filter by assigned user ID' })
  @ApiQuery({ name: 'projectId', type: Number, required: false, description: 'Filter by project ID' })
  @ApiQuery({ name: 'overdue', type: Boolean, required: false, description: 'Get overdue tasks only' })
  @ApiQuery({ name: 'upcoming', type: Boolean, required: false, description: 'Get upcoming tasks' })
  @ApiQuery({ name: 'daysAhead', type: Number, required: false, description: 'Days ahead for upcoming filter (default: 7)' })
  @ApiResponse({ status: 200, description: 'Tasks retrieved successfully' })
  async getAllTasks(
    @Query('status') status?: TaskStatus,
    @Query('assignedToId', new ParseIntPipe({ optional: true })) assignedToId?: number,
    @Query('projectId', new ParseIntPipe({ optional: true })) projectId?: number,
    @Query('overdue') overdue?: boolean,
    @Query('upcoming') upcoming?: boolean,
    @Query('daysAhead', new ParseIntPipe({ optional: true })) daysAhead?: number,
  ): Promise<{ message: string; result: TaskDto[] }> {
    const result = await this.taskService.getAllTasks({
      status,
      assignedToId,
      projectId,
      overdue: overdue === true || overdue === 'true' as any,
      upcoming: upcoming === true || upcoming === 'true' as any,
      daysAhead,
    });
    return { message: 'Tasks retrieved successfully', result };
  }

  /**
   * Get overdue tasks
   */
  @Get('overdue')
  @ApiOperation({ summary: 'Get overdue tasks' })
  @ApiQuery({ name: 'userId', type: Number, required: false, description: 'Filter by user ID' })
  @ApiResponse({ status: 200, description: 'Overdue tasks retrieved successfully' })
  async getOverdueTasks(@Query('userId', new ParseIntPipe({ optional: true })) userId?: number): Promise<{ message: string; result: TaskDto[] }> {
    const result = await this.taskService.getOverdueTasks(userId);
    return { message: 'Overdue tasks retrieved successfully', result };
  }

  /**
   * Get upcoming tasks
   */
  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming tasks (next 7 days by default)' })
  @ApiQuery({ name: 'daysAhead', type: Number, required: false, description: 'Days ahead (default: 7)' })
  @ApiQuery({ name: 'userId', type: Number, required: false, description: 'Filter by user ID' })
  @ApiResponse({ status: 200, description: 'Upcoming tasks retrieved successfully' })
  async getUpcomingTasks(
    @Query('daysAhead', new ParseIntPipe({ optional: true })) daysAhead?: number,
    @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
  ): Promise<{ message: string; result: TaskDto[] }> {
    const result = await this.taskService.getUpcomingTasks(daysAhead || 7, userId);
    return { message: 'Upcoming tasks retrieved successfully', result };
  }

  /**
   * Get task by ID
   */
  @Get('detail/:id')
  @ApiOperation({ summary: 'Get task by ID' })
  @ApiResponse({ status: 200, description: 'Task retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async getTaskById(@Param('id', ParseIntPipe) id: number): Promise<{ message: string; result: TaskDto }> {
    const result = await this.taskService.getTaskById(id);
    return { message: 'Task retrieved successfully', result };
  }

  /**
   * Get all tasks for a specific project
   */
  @Get('project/:projectId')
  @ApiOperation({ summary: 'Get all tasks for a specific project' })
  @ApiResponse({ status: 200, description: 'Tasks for project retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getTasksByProject(
    @Param('projectId', ParseIntPipe) projectId: number,
  ): Promise<{ message: string; result: TaskDto[] }> {
    const result = await this.taskService.getTasksByProjectId(projectId);
    return { message: `Tasks for project ${projectId} retrieved successfully`, result };
  }

  /**
   * Update task
   */
  @Put('update/:id')
  @ApiOperation({ summary: 'Update task' })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async updateTask(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<{ message: string; result: TaskDto }> {
    const result = await this.taskService.updateTask(id, updateTaskDto);
    return { message: 'Task updated successfully', result };
  }

  /**
   * Delete task
   */
  @Delete('delete/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete task' })
  @ApiResponse({ status: 204, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async deleteTask(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.taskService.deleteTask(id);
    return { message: 'Task deleted successfully' };
  }

  /**
   * Assign task to user
   */
  @Put('assign/:id')
  @ApiOperation({ summary: 'Assign task to user' })
  @ApiResponse({ status: 200, description: 'Task assigned successfully' })
  @ApiResponse({ status: 404, description: 'Task or user not found' })
  async assignTask(
    @Param('id', ParseIntPipe) id: number,
    @Body('assignedToId', ParseIntPipe) assignedToId: number,
  ): Promise<{ message: string; result: TaskDto }> {
    const result = await this.taskService.assignTask(id, assignedToId);
    return { message: 'Task assigned successfully', result };
  }

  /**
   * Update task status
   */
  @Put('status/:id')
  @ApiOperation({ summary: 'Update task status' })
  @ApiResponse({ status: 200, description: 'Task status updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async updateTaskStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: TaskStatus,
  ): Promise<{ message: string; result: TaskDto }> {
    const result = await this.taskService.updateTaskStatus(id, status);
    return { message: 'Task status updated successfully', result };
  }
}
