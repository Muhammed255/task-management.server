import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { BudgetCategory } from 'src/core/enums';

export class CreateProjectBudgetDto {
  @ApiProperty({ description: 'Budget category', enum: BudgetCategory })
  @IsNotEmpty()
  @IsEnum(BudgetCategory)
  category: BudgetCategory;

  @ApiProperty({ description: 'Allocated amount' })
  @IsNotEmpty()
  @IsNumber()
  allocatedAmount: number;

  @ApiPropertyOptional({ description: 'Spent amount' })
  @IsOptional()
  @IsNumber()
  spentAmount?: number;

  @ApiPropertyOptional({ description: 'Budget description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Project ID' })
  @IsNotEmpty()
  @IsNumber()
  projectId: number;
}

export class UpdateProjectBudgetDto {
  @ApiPropertyOptional({ description: 'Allocated amount' })
  @IsOptional()
  @IsNumber()
  allocatedAmount?: number;

  @ApiPropertyOptional({ description: 'Spent amount' })
  @IsOptional()
  @IsNumber()
  spentAmount?: number;

  @ApiPropertyOptional({ description: 'Budget description' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class ProjectBudgetDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ enum: BudgetCategory })
  category: BudgetCategory;

  @ApiProperty()
  allocatedAmount: number;

  @ApiProperty()
  spentAmount: number;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  projectId?: number;
}
