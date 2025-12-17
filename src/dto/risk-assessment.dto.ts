import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AssessmentStatus } from 'src/core/enums';

export class CreateRiskAssessmentDto {
  @ApiProperty({ description: 'Risk score' })
  @IsNotEmpty()
  @IsNumber()
  score: number;

  @ApiPropertyOptional({ description: 'Assessment findings' })
  @IsOptional()
  @IsString()
  findings?: string;

  @ApiPropertyOptional({ description: 'Mitigation plan' })
  @IsOptional()
  @IsString()
  mitigationPlan?: string;

  @ApiProperty({ description: 'Assessment date' })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  assessmentDate: Date;

  @ApiProperty({ description: 'Project ID' })
  @IsNotEmpty()
  @IsNumber()
  projectId: number;

  @ApiProperty({ description: 'Risk criteria ID' })
  @IsNotEmpty()
  @IsNumber()
  criteriaId: number;

  @ApiProperty({ description: 'Assessor user ID' })
  @IsNotEmpty()
  @IsNumber()
  assessedById: number;
}

export class UpdateRiskAssessmentDto {
  @ApiPropertyOptional({ description: 'Risk score' })
  @IsOptional()
  @IsNumber()
  score?: number;

  @ApiPropertyOptional({ description: 'Assessment findings' })
  @IsOptional()
  @IsString()
  findings?: string;

  @ApiPropertyOptional({ description: 'Mitigation plan' })
  @IsOptional()
  @IsString()
  mitigationPlan?: string;

  @ApiPropertyOptional({ description: 'Assessment status', enum: AssessmentStatus })
  @IsOptional()
  @IsEnum(AssessmentStatus)
  status?: AssessmentStatus;
}

export class RiskAssessmentDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  score: number;

  @ApiPropertyOptional()
  findings?: string;

  @ApiPropertyOptional()
  mitigationPlan?: string;

  @ApiProperty({ enum: AssessmentStatus })
  status: AssessmentStatus;

  @ApiProperty()
  assessmentDate: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  projectId?: number;

  @ApiPropertyOptional()
  criteriaId?: number;

  @ApiPropertyOptional()
  assessedById?: number;
}
