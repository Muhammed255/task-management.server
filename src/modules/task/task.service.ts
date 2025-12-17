import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from 'src/database/entity/task.entity';
import { CreateTaskDto, TaskDto, UpdateTaskDto } from 'src/dto/task.dto';
import { Repository, LessThan, MoreThan, Between } from 'typeorm';
import { TaskManagerService } from '../task-manager/task-manager.service';
import { UserService } from '../user/user.service';
import { TaskStatus } from '../../core/enums/task-status.enum';
import { User } from 'src/database/entity';
import { UserDto } from 'src/dto/user.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    private userService: UserService,
    private taskManagerService: TaskManagerService,
  ) {}

  /**
   * Create a new task
   */
  async createTask(createTaskDto: CreateTaskDto): Promise<TaskDto> {
    const { title, description, dueDate, status, assignedToId, taskManagerId, projectId, priority } =
      createTaskDto;
    if (
      !title ||
      !description ||
      !dueDate ||
      !status ||
      !assignedToId ||
      !taskManagerId
    ) {
      throw new BadRequestException('All fields are required');
    }

    const assignedTo = await this.userService.findUserById(assignedToId);
    const taskManager =
      await this.taskManagerService.getTaskManager(taskManagerId);
    
    const task = this.taskRepository.create({
      title,
      description,
      dueDate,
      status,
      priority: priority || 1,
      assignedTo,
      taskManager,
      project: projectId ? { id: projectId } : null,
    });

    const savedTask = await this.taskRepository.save(task);
    return this.mapToDto(savedTask);
  }

  /**
   * Get all tasks with optional filters
   */
  async getAllTasks(filters?: {
    status?: TaskStatus;
    assignedToId?: number;
    projectId?: number;
    overdue?: boolean;
    upcoming?: boolean;
    daysAhead?: number;
  }): Promise<TaskDto[]> {
    const queryBuilder = this.taskRepository.createQueryBuilder('task')
      .leftJoinAndSelect('task.assignedTo', 'assignedTo')
      .leftJoinAndSelect('task.project', 'project')
      .leftJoinAndSelect('task.taskManager', 'taskManager');

    // Apply filters
    if (filters?.status) {
      queryBuilder.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters?.assignedToId) {
      queryBuilder.andWhere('task.assignedToId = :assignedToId', { assignedToId: filters.assignedToId });
    }

    if (filters?.projectId) {
      queryBuilder.andWhere('task.projectId = :projectId', { projectId: filters.projectId });
    }

    // Overdue tasks (due date is in the past and not completed)
    if (filters?.overdue) {
      const now = new Date();
      queryBuilder.andWhere('task.dueDate < :now', { now })
        .andWhere('task.status != :completedStatus', { completedStatus: TaskStatus.COMPLETED });
    }

    // Upcoming tasks (due within specified days)
    if (filters?.upcoming) {
      const now = new Date();
      const daysAhead = filters.daysAhead || 7; // Default 7 days
      const futureDate = new Date();
      futureDate.setDate(now.getDate() + daysAhead);
      
      queryBuilder.andWhere('task.dueDate BETWEEN :now AND :futureDate', { now, futureDate })
        .andWhere('task.status != :completedStatus', { completedStatus: TaskStatus.COMPLETED });
    }

    queryBuilder.orderBy('task.dueDate', 'ASC');
    const tasks = await queryBuilder.getMany();
    return tasks.map(task => this.mapToDto(task));
  }

  /**
   * Get task by ID
   */
  async getTaskById(id: number): Promise<TaskDto> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['assignedTo', 'project', 'taskManager'],
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return this.mapToDto(task);
  }

  /**
   * Get all tasks for a specific project
   */
  async getTasksByProjectId(projectId: number): Promise<TaskDto[]> {
    const tasks = await this.taskRepository.find({
      where: { project: { id: projectId } },
      relations: ['assignedTo', 'project', 'taskManager'],
      order: {
        dueDate: 'ASC',
      },
    });

    if (!tasks) {
      throw new NotFoundException(`No tasks found for project with ID ${projectId}`);
    }
    return tasks.map(task => this.mapToDto(task));
  }

  /**
   * Update task
   */
  async updateTask(id: number, updateTaskDto: UpdateTaskDto): Promise<TaskDto> {
    const task = await this.getTaskById(id);

    // Update assigned user if changed
    if (updateTaskDto.assignedToId && updateTaskDto.assignedToId !== task.assignedTo.id) {
      const assignedTo = await this.userService.findUserById(updateTaskDto.assignedToId);
      (task.assignedTo as UserDto) = assignedTo;
    }

    // Update other fields
    if (updateTaskDto.title) task.title = updateTaskDto.title;
    if (updateTaskDto.description) task.description = updateTaskDto.description;
    if (updateTaskDto.dueDate) task.dueDate = updateTaskDto.dueDate;
    if (updateTaskDto.status) task.status = updateTaskDto.status;
    if (updateTaskDto.priority !== undefined) task.priority = updateTaskDto.priority;
    if (updateTaskDto.projectId) task.project = { id: updateTaskDto.projectId } as any;

    const updatedTask = await this.taskRepository.save(task as any);
    return this.mapToDto(updatedTask);
  }

  /**
   * Delete task
   */
  async deleteTask(id: number): Promise<void> {
    const result = await this.taskRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
  }

  /**
   * Assign task to user
   */
  async assignTask(id: number, assignedToId: number): Promise<TaskDto> {
    const task = await this.getTaskById(id);
    const assignedTo = await this.userService.findUserById(assignedToId);
    
    (task as any).assignedTo = assignedTo;
    const updatedTask = await this.taskRepository.save(task as any);
    return this.mapToDto(updatedTask);
  }

  /**
   * Update task status
   */
  async updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
    const task = await this.getTaskById(id);
    task.status = status;
    return await this.taskRepository.save(task);
  }

  /**
   * Get overdue tasks
   */
  async getOverdueTasks(userId?: number): Promise<TaskDto[]> {
    return await this.getAllTasks({
      overdue: true,
      assignedToId: userId,
    });
  }

  /**
   * Get upcoming tasks
   */
  async getUpcomingTasks(daysAhead: number = 7, userId?: number): Promise<TaskDto[]> {
    return await this.getAllTasks({
      upcoming: true,
      daysAhead,
      assignedToId: userId,
    });
  }

  private mapToDto(task: Task): TaskDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      status: task.status,
      priority: task.priority,
      assignedTo: task.assignedTo,
      project: task.project,
    };
  }
}
