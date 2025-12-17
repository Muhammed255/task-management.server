import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from 'src/database/entity/project.entity';
import { ProjectBudget } from 'src/database/entity/project-budget.entity';
import { User } from 'src/database/entity/user.entity';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ProjectDto,
} from 'src/dto/project.dto';
import {
  CreateProjectBudgetDto,
  ProjectBudgetDto,
} from 'src/dto/project-budget.dto';
import { ProjectStatus } from 'src/core/enums/project-status.enum';
import { RiskLevel } from 'src/core/enums/risk-level.enum';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(ProjectBudget)
    private readonly budgetRepository: Repository<ProjectBudget>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createProject(createProjectDto: CreateProjectDto): Promise<ProjectDto> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: createProjectDto.ownerId },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const project = this.projectRepository.create({
        name: createProjectDto.name,
        description: createProjectDto.description,
        status: createProjectDto.status || ProjectStatus.PLANNING,
        startDate: createProjectDto.startDate,
        endDate: createProjectDto.endDate,
        owner: user,
      });

      const savedProject = await this.projectRepository.save(project);
      return this.mapToDto(savedProject);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create project');
    }
  }

  async getAllProjects(userId?: number): Promise<ProjectDto[]> {
    try {
      const queryBuilder = this.projectRepository
        .createQueryBuilder('project')
        .leftJoinAndSelect('project.owner', 'owner')
        .orderBy('project.createdAt', 'DESC');

      if (userId) {
        queryBuilder.where('owner.id = :userId', { userId });
      }

      const projects = await queryBuilder.getMany();
      return projects.map((project) => this.mapToDto(project));
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch projects');
    }
  }

  async getProjectById(id: number): Promise<ProjectDto> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id },
        relations: ['owner', 'tasks', 'budgets'],
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${id} not found`);
      }

      return this.mapToDto(project);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch project');
    }
  }

  async updateProject(
    id: number,
    updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    try {
      const project = await this.projectRepository.findOne({ where: { id } });

      if (!project) {
        throw new NotFoundException(`Project with ID ${id} not found`);
      }

      Object.assign(project, updateProjectDto);
      const updatedProject = await this.projectRepository.save(project);
      return this.mapToDto(updatedProject);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update project');
    }
  }

  async deleteProject(id: number): Promise<boolean> {
    try {
      const result = await this.projectRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Project with ID ${id} not found`);
      }
      return true
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete project');
    }
  }

  async getProjectBudgets(projectId: number): Promise<ProjectBudgetDto[]> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      const budgets = await this.budgetRepository.find({
        where: { project: { id: projectId } },
      });

      return budgets.map((budget) => this.mapBudgetToDto(budget));
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch project budgets');
    }
  }

  async addProjectBudget(
    projectId: number,
    createBudgetDto: CreateProjectBudgetDto,
  ): Promise<ProjectBudgetDto> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      const budget = this.budgetRepository.create({
        ...createBudgetDto,
        project,
      });

      const savedBudget = await this.budgetRepository.save(budget);
      return this.mapBudgetToDto(savedBudget);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to add budget to project');
    }
  }

  async getRiskyProjects(): Promise<ProjectDto[]> {
    try {
      const riskyProjects = await this.projectRepository.find({
        where: [
          { riskLevel: RiskLevel.HIGH },
          { riskLevel: RiskLevel.CRITICAL },
        ],
        relations: ['owner'],
        order: { riskLevel: 'DESC', createdAt: 'DESC' },
      });

      return riskyProjects.map((project) => this.mapToDto(project));
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch risky projects');
    }
  }

  private mapToDto(project: Project): ProjectDto {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      startDate: project.startDate,
      endDate: project.endDate,
      riskLevel: project.riskLevel,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      ownerId: project.owner?.id,
    };
  }

  private mapBudgetToDto(budget: ProjectBudget): ProjectBudgetDto {
    return {
      id: budget.id,
      category: budget.category,
      allocatedAmount: budget.allocatedAmount,
      spentAmount: budget.spentAmount,
      description: budget.description,
      createdAt: budget.createdAt,
      updatedAt: budget.updatedAt,
      projectId: budget.project?.id,
    };
  }
}
