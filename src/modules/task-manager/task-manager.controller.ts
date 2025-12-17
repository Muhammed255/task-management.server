import {
  Controller,
  Get,
  Put,
  Delete,
  Post,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Roles } from 'src/database/entity/roles.decorator';
import { RolesGuard } from 'src/modules/auth/strategies/roles.guard';
import { UserRole } from 'src/core/enums/user-role.enum';
import { CreateTaskManagerDto, TaskManagerDto } from 'src/dto/task-manager.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { TaskManagerService } from '../task-manager/task-manager.service';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';
import { AuthAdmin } from 'src/core/decorators/auth-admin';
import { User } from 'src/database/entity';
import { UserDto } from 'src/dto/user.dto';

@Controller('task-managers')
// @AuthMember()
// @UseGuards(JwtAuthGuard, RolesGuard)
export class TaskManagerController {
  constructor(private readonly taskManagerService: TaskManagerService) {}

  @Post('create')
  @AuthAdmin()
  @ApiOperation({ summary: 'Create a new task manager (Admin only)' })
  @ApiResponse({ status: 201, type: TaskManagerDto })
  async createTaskManager(
    @Body() createDto: CreateTaskManagerDto,
  ): Promise<{ message: string; result: TaskManagerDto }> {
    const result =
      await this.taskManagerService.createTaskManager(createDto);
    return { message: 'Task manager created successfully', result };
  }

  @Get('list')
  @AuthAdmin()
  @ApiOperation({ summary: 'Get all task managers (Admin only)' })
  @ApiResponse({ status: 200, type: [TaskManagerDto] })
  async getAllTaskManagers(): Promise<{message: string; result: TaskManagerDto[]}> {
    const result = await this.taskManagerService.findAll();
    return { message: 'Task managers retrieved successfully', result };
  }

  @Put('update/:id')
  @AuthAdmin()
  @ApiOperation({ summary: 'Update task manager details (Admin only)' })
  @ApiResponse({ status: 200, type: TaskManagerDto })
  async updateTaskManager(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: CreateTaskManagerDto,
  ): Promise<{ message: string; result: TaskManagerDto }> {
    const result = await this.taskManagerService.update(id, updateDto);
    return { message: 'Task manager updated successfully', result };
  }

  @Delete('delete/:id')
  @AuthAdmin()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task manager (Admin only)' })
  @ApiResponse({ status: 204 })
  async deleteTaskManager(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    await this.taskManagerService.delete(id);
    return { message: 'Task manager deleted successfully' };
  }

  @Post('team/add-user/:id')
  @AuthAdmin()
  @ApiOperation({ summary: "Add a user to a task manager's team (Admin only)" })
  @ApiResponse({ status: 201, description: 'User added to team' })
  async addUserToManager(
    @Param('id', ParseIntPipe) managerId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ): Promise<{ message: string; result: UserDto }> {
    const result = await this.taskManagerService.addUserToManager(
      managerId,
      userId,
    );
    return { message: 'User added to team successfully', result };
  }

  @Delete('team/remove-user/:managerId/:userId')
  @AuthAdmin()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove a user from a task manager's team (Admin only)",
  })
  @ApiResponse({ status: 204, description: 'User removed from team' })
  async removeUserFromManager(
    @Param('managerId', ParseIntPipe) managerId: number,
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<{ message: string }> {
    await this.taskManagerService.removeUserFromManager(managerId, userId);
    return { message: 'User removed from team successfully' };
  }
}
