import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CriteriaType } from 'src/core/enums';

export class CreateRiskCriteriaDto {
  @ApiProperty({ description: 'Criteria name' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Criteria type', enum: CriteriaType })
  @IsNotEmpty()
  @IsEnum(CriteriaType)
  type: CriteriaType;

  @ApiPropertyOptional({ description: 'Criteria description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Weightage (importance)' })
  @IsOptional()
  @IsNumber()
  weightage?: number;

  @ApiProperty({ description: 'Threshold value' })
  @IsNotEmpty()
  @IsNumber()
  threshold: number;
}

export class UpdateRiskCriteriaDto {
  @ApiPropertyOptional({ description: 'Criteria name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Criteria description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Weightage (importance)' })
  @IsOptional()
  @IsNumber()
  weightage?: number;

  @ApiPropertyOptional({ description: 'Threshold value' })
  @IsOptional()
  @IsNumber()
  threshold?: number;

  @ApiPropertyOptional({ description: 'Active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class RiskCriteriaDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: CriteriaType })
  type: CriteriaType;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  weightage: number;

  @ApiProperty()
  threshold: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
