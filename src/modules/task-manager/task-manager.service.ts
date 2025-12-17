import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TaskManager } from 'src/database/entity/task-manager.entity';
import { User } from 'src/database/entity/user.entity';
import {
  CreateTaskManagerDto,
  TaskManagerDto,
  UpdateTaskManagerDto,
} from 'src/dto/task-manager.dto';
import { UserDto } from 'src/dto/user.dto';
import { Repository } from 'typeorm';

@Injectable()
export class TaskManagerService {
  constructor(
    @InjectRepository(TaskManager)
    private readonly taskManagerRepository: Repository<TaskManager>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createTaskManager(
    createTaskManagerDto: CreateTaskManagerDto,
  ): Promise<TaskManagerDto> {
    const { name } = createTaskManagerDto;
    if (!name) {
      throw new BadRequestException('Name is required');
    }

    const existing = await this.taskManagerRepository.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException('Task manager with this name already exists');
    }

    const taskManager = this.taskManagerRepository.create({ name });
    const savedManager = await this.taskManagerRepository.save(taskManager);
    return this.mapToDto(savedManager);
  }

  async getTaskManager(id: number): Promise<TaskManagerDto> {
    const taskManager = await this.taskManagerRepository.findOne({
      where: { id },
    });
    if (!taskManager) {
      throw new NotFoundException(`Task Manager with ID ${id} not found`);
    }
    return this.mapToDto(taskManager);
  }

  async findAll(): Promise<TaskManagerDto[]> {
    const managers = await this.taskManagerRepository.find({
      relations: ['users'],
    });
    return managers.map((manager) => this.mapToDto(manager));
  }

  async update(
    id: number,
    updateDto: UpdateTaskManagerDto,
  ): Promise<TaskManagerDto> {
    const manager = await this.taskManagerRepository.findOneBy({ id });
    if (!manager) {
      throw new NotFoundException(`Task Manager with ID ${id} not found`);
    }

    Object.assign(manager, updateDto);
    const updatedManager = await this.taskManagerRepository.save(manager);
    return this.mapToDto(updatedManager);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.taskManagerRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Task Manager with ID ${id} not found`);
    }
    return true;
  }

  async addUserToManager(managerId: number, userId: number): Promise<UserDto> {
    const manager = await this.taskManagerRepository.findOneBy({ id: managerId });
    if (!manager) {
      throw new NotFoundException(`Task Manager with ID ${managerId} not found`);
    }

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    user.taskManager = manager;
    const savedUser = await this.userRepository.save(user);
    return this.mapUserToDto(savedUser);
  }

  async removeUserFromManager(managerId: number, userId: number): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { id: userId, taskManager: { id: managerId } } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} is not in Task Manager ${managerId}`);
    }
    user.taskManager = null;
    await this.userRepository.save(user);
    return true;
  }

  private mapToDto(manager: TaskManager): TaskManagerDto {
    return {
      id: manager.id,
      name: manager.name,
    };
  }

  private mapUserToDto(user: User): UserDto {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      plan: user.plan,
    };
  }
}
