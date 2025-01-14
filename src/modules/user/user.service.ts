import {
	BadGatewayException,
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entity/user.entity';
import { CreateUserDto } from 'src/dto/user.dto';
import { Repository } from 'typeorm';
import { TaskManagerService } from '../task-manager/task-manager.service';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private taskManagerService: TaskManagerService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const { username, email, password, plan, taskManagerId } = createUserDto;
    if (!username || !email || !password || !plan || !taskManagerId) {
      throw new BadRequestException('All fields are required');
    }

    const taskManager =
      await this.taskManagerService.getTaskManager(taskManagerId);
    const user = new User();
    user.username = username;
    user.email = email;
    user.password = password;
    user.plan = plan;
    user.taskManager = taskManager;
    return await this.userRepository.save(user);
  }

  async findUserById(id: number) {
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
}
