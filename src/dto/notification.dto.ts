import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { NotificationType } from 'src/core/enums';

export class CreateNotificationDto {
  @ApiProperty({ description: 'Notification type', enum: NotificationType })
  @IsNotEmpty()
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ description: 'Notification title' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ description: 'Notification message' })
  @IsNotEmpty()
  @IsString()
  message: string;

  @ApiPropertyOptional({ description: 'Link associated with notification' })
  @IsOptional()
  @IsString()
  link?: string;

  @ApiProperty({ description: 'User ID to send notification to' })
  @IsNotEmpty()
  userId: number;
}

export class UpdateNotificationDto {
  @ApiPropertyOptional({ description: 'Read status' })
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}

export class NotificationDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ enum: NotificationType })
  type: NotificationType;

  @ApiProperty()
  title: string;

  @ApiProperty()
  message: string;

  @ApiProperty()
  isRead: boolean;

  @ApiPropertyOptional()
  link?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  userId?: number;
}
