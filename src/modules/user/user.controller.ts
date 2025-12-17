import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateUserDto, UserDto } from 'src/dto/user.dto';
import { User } from 'src/database/entity';
import { UserService } from './user.service';

@Controller('users')
@ApiTags('User')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new user' })
  async createUser(@Body() createUserDto: CreateUserDto): Promise<{ message: string; result: UserDto }> {
    const result = await this.userService.createUser(createUserDto);
    return { message: 'User created successfully', result };
  }
}
