import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDate, IsEnum, IsInt, IsNotEmpty, IsString, Min, IsOptional, Max } from 'class-validator';
import { TaskStatus } from '../core/enums/task-status.enum';
import { UserDto } from './auth.dto';
import { ProjectDto } from './project.dto';

export class CreateTaskDto {
  @ApiProperty({ description: 'Task title', example: 'Implement authentication' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ description: 'Task description', example: 'Add JWT authentication to the API' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: 'Task due date', example: '2025-12-31' })
  @IsNotEmpty()
  @IsDate()
  dueDate: Date;

  @ApiProperty({ description: 'Task status', enum: TaskStatus, example: TaskStatus.OPEN })
  @IsNotEmpty()
  @IsEnum(TaskStatus)
  status: TaskStatus;

  @ApiProperty({ description: 'User ID to assign task to', example: 1 })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  assignedToId: number;

  @ApiProperty({ description: 'Task manager ID', example: 1 })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  taskManagerId: number;

  @ApiPropertyOptional({ description: 'Project ID', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  projectId?: number;

  @ApiPropertyOptional({ description: 'Task priority (1-5)', example: 3, minimum: 1, maximum: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  priority?: number;
}

export class UpdateTaskDto {
  @ApiPropertyOptional({ description: 'Task title', example: 'Implement authentication' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Task description', example: 'Add JWT authentication to the API' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Task due date', example: '2025-12-31' })
  @IsOptional()
  @IsDate()
  dueDate?: Date;

  @ApiPropertyOptional({ description: 'Task status', enum: TaskStatus, example: TaskStatus.IN_PROGRESS })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ description: 'User ID to assign task to', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  assignedToId?: number;

  @ApiPropertyOptional({ description: 'Project ID', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  projectId?: number;

  @ApiPropertyOptional({ description: 'Task priority (1-5)', example: 3, minimum: 1, maximum: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  priority?: number;
}

export class TaskDto {
  @ApiProperty()
  @IsNotEmpty()
  id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  dueDate: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(TaskStatus)
  status: TaskStatus;
  
  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Max(5)
  priority: number;

  @ApiPropertyOptional()
  @IsOptional()
  assignedTo?: UserDto;

  // project
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  project?: ProjectDto;
}
