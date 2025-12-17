import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entity/user.entity';
import { CreateUserDto, UserDto } from 'src/dto/user.dto';
import { Repository } from 'typeorm';
import { TaskManagerService } from '../task-manager/task-manager.service';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private taskManagerService: TaskManagerService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserDto> {
    const { username, email, password, plan, taskManagerId } = createUserDto;
    if (!username || !email || !password || !plan || !taskManagerId) {
      throw new BadRequestException('All fields are required');
    }

    const taskManager =
      await this.taskManagerService.getTaskManager(taskManagerId);
    const user = this.userRepository.create({
      username,
      email,
      password,
      plan,
      taskManager,
    });
    const savedUser = await this.userRepository.save(user);
    return this.mapToDto(savedUser);
  }

  async findUserById(id: number): Promise<UserDto> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) {
        throw new NotFoundException('No user found!');
      }
      return user;
    } catch (err) {
      throw new BadGatewayException('Error occured!:', err);
    }
  }

  private mapToDto(user: User): UserDto {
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
