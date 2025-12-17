import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../../database/entity/project.entity';
import { Task } from '../../database/entity/task.entity';
import { ProjectResource } from '../../database/entity/project-resource.entity';
import { ProjectBudget } from '../../database/entity/project-budget.entity';
import { User } from '../../database/entity/user.entity';
import { ProjectStatus } from '../../core/enums/project-status.enum';
import { TaskStatus } from '../../enum/task-status.enum';
import { RiskLevel } from 'src/core/enums/risk-level.enum';

export interface ProjectSummary {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingTasks: number;
}

export interface TeamPerformance {
  teamName: string;
  completionRate: number;
  tasksCompleted: number;
  tasksTotal: number;
}

export interface Activity {
  id: number;
  type: string;
  description: string;
  timestamp: Date;
}

export interface ResourceAllocation {
  id: number;
  name: string;
  allocatedPercentage: number;
  currentProjects: number;
}

export interface BudgetOverview {
  totalBudget: number;
  spent: number;
  remaining: number;
}

export interface ProjectRisk {
  id: number;
  name: string;
  riskLevel: RiskLevel;
  assessmentDate: Date;
  findings: string;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(ProjectResource)
    private projectResourceRepository: Repository<ProjectResource>,
    @InjectRepository(ProjectBudget)
    private projectBudgetRepository: Repository<ProjectBudget>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * Get project summary statistics
   */
  async getProjectSummary(): Promise<ProjectSummary> {
    const totalProjects = await this.projectRepository.count();
    const activeProjects = await this.projectRepository.count({
      where: { status: ProjectStatus.IN_PROGRESS },
    });
    const completedProjects = await this.projectRepository.count({
      where: { status: ProjectStatus.COMPLETED },
    });
    const pendingTasks = await this.taskRepository.count({
      where: { status: TaskStatus.OPEN },
    });

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      pendingTasks,
    };
  }

  /**
   * Get team performance metrics
   */
  async getTeamPerformance(): Promise<TeamPerformance[]> {
    // Get all users (team members)
    const users = await this.userRepository.find({
      select: ['id', 'firstName', 'lastName'],
    });

    const teamPerformance: TeamPerformance[] = [];

    for (const user of users) {
      const teamName = `${user.firstName} ${user.lastName}`;
      
      const tasksTotal = await this.taskRepository.count({
        where: { assignedTo: { id: user.id } },
      });

      const tasksCompleted = await this.taskRepository.count({
        where: { 
          assignedTo: { id: user.id },
          status: TaskStatus.COMPLETED,
        },
      });

      const completionRate = tasksTotal > 0 
        ? Math.round((tasksCompleted / tasksTotal) * 100) 
        : 0;

      teamPerformance.push({
        teamName,
        completionRate,
        tasksCompleted,
        tasksTotal,
      });
    }

    return teamPerformance;
  }

  /**
   * Get recent activities (recent project and task updates)
   */
  async getActivities(): Promise<Activity[]> {
    const activities: Activity[] = [];

    // Get recently created projects
    const recentProjects = await this.projectRepository.find({
      order: { createdAt: 'DESC' },
      take: 5,
    });

    for (const project of recentProjects) {
      activities.push({
        id: project.id,
        type: 'project',
        description: `Project "${project.name}" was created`,
        timestamp: project.createdAt,
      });
    }

    // Get recently updated tasks
    const recentTasks = await this.taskRepository.find({
      order: { updatedAt: 'DESC' },
      take: 5,
      relations: ['project'],
    });

    for (const task of recentTasks) {
      activities.push({
        id: task.id,
        type: 'task',
        description: `Task "${task.title}" was updated in project "${task.project?.name || 'Unknown'}"`,
        timestamp: task.updatedAt,
      });
    }

    // Sort all activities by timestamp
    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return activities.slice(0, 10);
  }

  /**
   * Get resource allocation overview
   */
  async getResourceAllocations(): Promise<ResourceAllocation[]> {
    // Get all project resources with their allocations
    const resources = await this.projectResourceRepository
      .createQueryBuilder('pr')
      .leftJoinAndSelect('pr.resource', 'resource')
      .leftJoin('pr.project', 'project')
      .select('resource.id', 'id')
      .addSelect('resource.name', 'name')
      .addSelect('COUNT(DISTINCT project.id)', 'currentProjects')
      .addSelect('AVG(pr.quantityAllocated)', 'averageAllocation')
      .groupBy('resource.id')
      .addGroupBy('resource.name')
      .getRawMany();

      console.log(resources);

    return resources.map((resource) => ({
      id: resource.id,
      name: resource.name,
      quantity: parseInt(resource.quantity) || 0,
      allocatedPercentage: Math.round(resource.averageAllocation || 0),
      currentProjects: parseInt(resource.currentProjects) || 0,
    }));
  }

  /**
   * Get budget overview across all projects
   */
  async getBudgetOverview(): Promise<BudgetOverview> {
    const budgets = await this.projectBudgetRepository.find();

    const totalBudget = budgets.reduce((sum, budget) => sum + budget.allocatedAmount, 0);
    const spent = budgets.reduce((sum, budget) => sum + budget.spentAmount, 0);
    const remaining = totalBudget - spent;

    return {
      totalBudget,
      spent,
      remaining,
    };
  }

  /**
   * Get project risks (HIGH or CRITICAL)
   */
  async getProjectRisks(): Promise<ProjectRisk[]> {
    const riskyProjects = await this.projectRepository.find({
      where: [{ riskLevel: RiskLevel.HIGH }, { riskLevel: RiskLevel.CRITICAL }],
      relations: ['riskAssessments'],
      order: {
        riskLevel: 'DESC',
        updatedAt: 'DESC',
      },
      take: 10,
    });

    return riskyProjects.map((project) => {
      const latestAssessment = project.riskAssessments?.[0];
      return {
        id: project.id,
        name: project.name,
        riskLevel: project.riskLevel,
        assessmentDate: latestAssessment?.assessmentDate || project.updatedAt,
        findings: latestAssessment?.findings || 'No assessment findings.',
      };
    });
  }
}
