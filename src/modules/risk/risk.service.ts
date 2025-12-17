import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RiskCriteria } from 'src/database/entity/risk-criteria.entity';
import { RiskAssessment } from 'src/database/entity/risk-assessment.entity';
import { Project } from 'src/database/entity/project.entity';
import { User } from 'src/database/entity/user.entity';
import {
  CreateRiskCriteriaDto,
  UpdateRiskCriteriaDto,
  RiskCriteriaDto,
} from 'src/dto/risk-criteria.dto';
import {
  CreateRiskAssessmentDto,
  UpdateRiskAssessmentDto,
  RiskAssessmentDto,
} from 'src/dto/risk-assessment.dto';
import { RiskLevel } from 'src/core/enums/risk-level.enum';

@Injectable()
export class RiskService {
  constructor(
    @InjectRepository(RiskCriteria)
    private readonly criteriaRepository: Repository<RiskCriteria>,
    @InjectRepository(RiskAssessment)
    private readonly assessmentRepository: Repository<RiskAssessment>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Risk Criteria Methods
  async createRiskCriteria(
    createCriteriaDto: CreateRiskCriteriaDto,
  ): Promise<RiskCriteriaDto> {
    try {
      const criteria = this.criteriaRepository.create(createCriteriaDto);
      const savedCriteria = await this.criteriaRepository.save(criteria);
      return this.mapCriteriaToDto(savedCriteria);
    } catch (error) {
      throw new InternalServerErrorException('Failed to create risk criteria');
    }
  }

  async getAllRiskCriteria(isActive?: boolean): Promise<RiskCriteriaDto[]> {
    try {
      const queryBuilder = this.criteriaRepository.createQueryBuilder('criteria');

      if (isActive !== undefined) {
        queryBuilder.where('criteria.isActive = :isActive', { isActive });
      }

      const criteria = await queryBuilder.orderBy('criteria.weightage', 'DESC').getMany();
      return criteria.map((c) => this.mapCriteriaToDto(c));
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch risk criteria');
    }
  }

  async getRiskCriteriaById(id: number): Promise<RiskCriteriaDto> {
    try {
      const criteria = await this.criteriaRepository.findOne({ where: { id } });

      if (!criteria) {
        throw new NotFoundException(`Risk criteria with ID ${id} not found`);
      }

      return this.mapCriteriaToDto(criteria);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch risk criteria');
    }
  }

  async updateRiskCriteria(
    id: number,
    updateCriteriaDto: UpdateRiskCriteriaDto,
  ): Promise<RiskCriteriaDto> {
    try {
      const criteria = await this.criteriaRepository.findOne({ where: { id } });

      if (!criteria) {
        throw new NotFoundException(`Risk criteria with ID ${id} not found`);
      }

      Object.assign(criteria, updateCriteriaDto);
      const updatedCriteria = await this.criteriaRepository.save(criteria);
      return this.mapCriteriaToDto(updatedCriteria);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update risk criteria');
    }
  }

  async deleteRiskCriteria(id: number): Promise<void> {
    try {
      const result = await this.criteriaRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Risk criteria with ID ${id} not found`);
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete risk criteria');
    }
  }

  // Risk Assessment Methods
  async createRiskAssessment(
    createAssessmentDto: CreateRiskAssessmentDto,
  ): Promise<RiskAssessmentDto> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: createAssessmentDto.projectId },
      });

      if (!project) {
        throw new NotFoundException('Project not found');
      }

      const criteria = await this.criteriaRepository.findOne({
        where: { id: createAssessmentDto.criteriaId },
      });

      if (!criteria) {
        throw new NotFoundException('Risk criteria not found');
      }

      const assessedBy = await this.userRepository.findOne({
        where: { id: createAssessmentDto.assessedById },
      });

      if (!assessedBy) {
        throw new NotFoundException('User not found');
      }

      const assessment = this.assessmentRepository.create({
        score: createAssessmentDto.score,
        findings: createAssessmentDto.findings,
        mitigationPlan: createAssessmentDto.mitigationPlan,
        assessmentDate: createAssessmentDto.assessmentDate,
        project,
        criteria,
        assessedBy,
      });

      const savedAssessment = await this.assessmentRepository.save(assessment);

      // Update project risk level based on assessment
      await this.updateProjectRiskLevel(project.id);

      return this.mapAssessmentToDto(savedAssessment);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create risk assessment');
    }
  }

  async getProjectRiskAssessments(
    projectId: number,
  ): Promise<RiskAssessmentDto[]> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      const assessments = await this.assessmentRepository.find({
        where: { project: { id: projectId } },
        relations: ['criteria', 'assessedBy'],
        order: { assessmentDate: 'DESC' },
      });

      return assessments.map((assessment) => this.mapAssessmentToDto(assessment));
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch risk assessments');
    }
  }

  async updateRiskAssessment(
    id: number,
    updateAssessmentDto: UpdateRiskAssessmentDto,
  ): Promise<RiskAssessmentDto> {
    try {
      const assessment = await this.assessmentRepository.findOne({
        where: { id },
        relations: ['project'],
      });

      if (!assessment) {
        throw new NotFoundException(`Risk assessment with ID ${id} not found`);
      }

      Object.assign(assessment, updateAssessmentDto);
      const updatedAssessment = await this.assessmentRepository.save(assessment);

      // Recalculate project risk level
      await this.updateProjectRiskLevel(assessment.project.id);

      return this.mapAssessmentToDto(updatedAssessment);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update risk assessment');
    }
  }

  // get project risks 
  async getProjectRisks(projectId: number): Promise<RiskAssessmentDto[]> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      const assessments = await this.assessmentRepository.find({
        where: { project: { id: projectId } },
        relations: ['criteria', 'assessedBy'],
        order: { assessmentDate: 'DESC' },
      });

      return assessments.map((assessment) => this.mapAssessmentToDto(assessment));
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch project risks');
    }
  }

  async updateProjectRiskLevel(projectId: number): Promise<void> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      // Get all assessments for this project
      const assessments = await this.assessmentRepository.find({
        where: { project: { id: projectId } },
        relations: ['criteria'],
      });

      if (assessments.length === 0) {
        // No assessments, keep default LOW risk
        return;
      }

      // Calculate weighted average score
      let totalWeightedScore = 0;
      let totalWeight = 0;

      for (const assessment of assessments) {
        const weight = assessment.criteria.weightage;
        totalWeightedScore += assessment.score * weight;
        totalWeight += weight;
      }

      const averageScore = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;

      // Determine risk level based on average score
      let riskLevel: RiskLevel;
      if (averageScore >= 8) {
        riskLevel = RiskLevel.CRITICAL;
      } else if (averageScore >= 6) {
        riskLevel = RiskLevel.HIGH;
      } else if (averageScore >= 4) {
        riskLevel = RiskLevel.MEDIUM;
      } else {
        riskLevel = RiskLevel.LOW;
      }

      project.riskLevel = riskLevel;
      await this.projectRepository.save(project);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update project risk level');
    }
  }

  private mapCriteriaToDto(criteria: RiskCriteria): RiskCriteriaDto {
    return {
      id: criteria.id,
      name: criteria.name,
      type: criteria.type,
      description: criteria.description,
      weightage: criteria.weightage,
      threshold: criteria.threshold,
      isActive: criteria.isActive,
      createdAt: criteria.createdAt,
      updatedAt: criteria.updatedAt,
    };
  }

  private mapAssessmentToDto(assessment: RiskAssessment): RiskAssessmentDto {
    return {
      id: assessment.id,
      score: assessment.score,
      findings: assessment.findings,
      mitigationPlan: assessment.mitigationPlan,
      status: assessment.status,
      assessmentDate: assessment.assessmentDate,
      createdAt: assessment.createdAt,
      updatedAt: assessment.updatedAt,
      projectId: assessment.project?.id,
      criteriaId: assessment.criteria?.id,
      assessedById: assessment.assessedBy?.id,
    };
  }
}
