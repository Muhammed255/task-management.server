import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { TaskStatus } from 'src/enum/task-status.enum';

export class CreateTaskDto {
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
  assignedToId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  taskManagerId: number;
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
}
