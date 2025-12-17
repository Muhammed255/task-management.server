import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AllocateResourceDto {
  @ApiProperty({ description: 'Resource ID' })
  @IsNotEmpty()
  @IsNumber()
  resourceId: number;

  @ApiProperty({ description: 'Quantity to allocate' })
  @IsNotEmpty()
  @IsNumber()
  quantityAllocated: number;

  @ApiPropertyOptional({ description: 'Allocation start date' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  allocationStartDate?: Date;

  @ApiPropertyOptional({ description: 'Allocation end date' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  allocationEndDate?: Date;
}

export class ProjectResourceDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  quantityAllocated: number;

  @ApiPropertyOptional()
  allocationStartDate?: Date;

  @ApiPropertyOptional()
  allocationEndDate?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  projectId?: number;

  @ApiPropertyOptional()
  resourceId?: number;
}
