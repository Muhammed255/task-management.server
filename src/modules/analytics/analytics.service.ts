import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Analytics } from 'src/database/entity/analytics.entity';
import { Project } from 'src/database/entity/project.entity';
import { ProjectBudget } from 'src/database/entity/project-budget.entity';
import { ProjectResource } from 'src/database/entity/project-resource.entity';
import { Resource } from 'src/database/entity/resource.entity';
import { Task } from 'src/database/entity/task.entity';
import { User } from 'src/database/entity/user.entity';
import { TaskStatus } from 'src/core/enums/task-status.enum';
import { In, LessThan, Not, Repository } from 'typeorm';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Analytics)
    private readonly analyticsRepository: Repository<Analytics>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Resource)
    private readonly resourceRepository: Repository<Resource>,
    @InjectRepository(ProjectResource)
    private readonly projectResourceRepository: Repository<ProjectResource>,
    @InjectRepository(ProjectBudget)
    private readonly projectBudgetRepository: Repository<ProjectBudget>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getProjectAnalytics() {
    // Placeholder for project analytics logic
    // Example: Count projects by status
    try {
      return await this.projectRepository
        .createQueryBuilder('project')
        .select('project.status, COUNT(project.id) as count')
        .groupBy('project.status')
        .getRawMany();
    } catch (error) {
      throw new InternalServerErrorException('Failed to get project analytics.');
    }
  }

  async getTaskAnalytics() {
    try {
      const totalTasksPromise = this.taskRepository.count();

      const tasksByStatusPromise = this.taskRepository
        .createQueryBuilder('task')
        .select('task.status', 'status')
        .addSelect('COUNT(task.id)', 'count')
        .groupBy('task.status')
        .getRawMany();

      const overdueTasksPromise = this.taskRepository.count({
        where: {
          dueDate: LessThan(new Date()),
          status: Not(TaskStatus.COMPLETED),
        },
      });

      const [totalTasks, tasksByStatusRaw, overdueTasks] = await Promise.all([
        totalTasksPromise,
        tasksByStatusPromise,
        overdueTasksPromise,
      ]);

      const tasksByStatus = tasksByStatusRaw.reduce((acc, item) => {
        acc[item.status] = parseInt(item.count, 10);
        return acc;
      }, {});

      return { totalTasks, tasksByStatus, overdueTasks };
    } catch (error) {
      throw new InternalServerErrorException('Failed to get task analytics.');
    }
  }

  async getResourceAnalytics() {
    try {
      const totalResourcesPromise = this.resourceRepository.count();

      const resourcesByTypePromise = this.resourceRepository
        .createQueryBuilder('resource')
        .select('resource.type', 'type')
        .addSelect('COUNT(resource.id)', 'count')
        .groupBy('resource.type')
        .getRawMany();

      const totalAllocatedPromise = this.projectResourceRepository
        .createQueryBuilder('pr')
        .select('SUM(pr.quantityAllocated)', 'total')
        .getRawOne();

      const mostAllocatedPromise = this.projectResourceRepository
        .createQueryBuilder('pr')
        .select('resource.name', 'name')
        .addSelect('SUM(pr.quantityAllocated)', 'totalAllocated')
        .innerJoin('pr.resource', 'resource')
        .groupBy('resource.name')
        .orderBy('"totalAllocated"', 'DESC')
        .limit(5)
        .getRawMany();

      const [totalResources, resourcesByType, totalAllocated, mostAllocated] =
        await Promise.all([
          totalResourcesPromise,
          resourcesByTypePromise,
          totalAllocatedPromise,
          mostAllocatedPromise,
        ]);

      return {
        totalResources,
        resourcesByType,
        totalAllocatedQuantity: parseInt(totalAllocated?.total, 10) || 0,
        mostAllocatedResources: mostAllocated,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to get resource analytics.');
    }
  }

  async getBudgetAnalytics() {
    try {
      const budgetSummaryPromise = this.projectBudgetRepository
        .createQueryBuilder('budget')
        .select('SUM(budget.allocatedAmount)', 'totalAllocated')
        .addSelect('SUM(budget.spentAmount)', 'totalSpent')
        .getRawOne();

      const projectsOverBudgetPromise = this.projectBudgetRepository
        .createQueryBuilder('budget')
        .select('budget.projectId', 'projectId')
        .addSelect('SUM(budget.allocatedAmount)', 'totalAllocated')
        .addSelect('SUM(budget.spentAmount)', 'totalSpent')
        .groupBy('budget.projectId')
        .having('SUM(budget.spentAmount) > SUM(budget.allocatedAmount)')
        .getRawMany();

      const [budgetSummary, projectsOverBudgetRaw] = await Promise.all([
        budgetSummaryPromise,
        projectsOverBudgetPromise,
      ]);

      const totalAllocated = parseFloat(budgetSummary?.totalAllocated) || 0;
      const totalSpent = parseFloat(budgetSummary?.totalSpent) || 0;

      const budgetUtilizationPercentage =
        totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

      let projectsOverBudget = [];
      if (projectsOverBudgetRaw.length > 0) {
        const projectIds = projectsOverBudgetRaw.map((p) => p.projectId);
        const projects = await this.projectRepository.find({
          where: { id: In(projectIds) },
          select: ['id', 'name'],
        });

        projectsOverBudget = projectsOverBudgetRaw.map((raw) => {
          const project = projects.find((p) => p.id === raw.projectId);
          const allocated = parseFloat(raw.totalAllocated);
          const spent = parseFloat(raw.totalSpent);
          return {
            projectId: raw.projectId,
            projectName: project?.name || 'Unknown Project',
            totalAllocated: allocated,
            totalSpent: spent,
            overage: spent - allocated,
          };
        });
      }

      return {
        totalAllocatedBudget: totalAllocated,
        totalSpentBudget: totalSpent,
        budgetUtilizationPercentage:
          Math.round(budgetUtilizationPercentage * 100) / 100, // Round to 2 decimal places
        projectsOverBudgetCount: projectsOverBudget.length,
        projectsOverBudget,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to get budget analytics.');
    }
  }

  async generateProjectReport(projectId: number) {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
        relations: [
          'owner',
          'budgets',
          'tasks',
          'projectResources',
          'projectResources.resource',
          'riskAssessments',
          'riskAssessments.criteria',
        ],
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found.`);
      }

      // 1. Budget Summary
      const budgetSummary = project.budgets.reduce(
        (acc, budget) => {
          acc.totalAllocated += parseFloat(budget.allocatedAmount as any);
          acc.totalSpent += parseFloat(budget.spentAmount as any);
          return acc;
        },
        { totalAllocated: 0, totalSpent: 0 },
      );

      // 2. Task Summary
      const taskSummary = {
        totalTasks: project.tasks.length,
        byStatus: project.tasks.reduce((acc, task) => {
          acc[task.status] = (acc[task.status] || 0) + 1;
          return acc;
        }, {}),
      };

      // 3. Resource Allocation
      const allocatedResources = project.projectResources.map((pr) => ({
        resourceName: pr.resource.name,
        resourceType: pr.resource.type,
        quantityAllocated: pr.quantityAllocated,
        allocationPeriod: `${pr.allocationStartDate} to ${pr.allocationEndDate}`,
      }));

      // 4. Risk Assessment Summary
      const riskSummary = project.riskAssessments.map((ra) => ({
        criteria: ra.criteria.name,
        score: ra.score,
        findings: ra.findings,
        mitigationPlan: ra.mitigationPlan,
      }));

      // 5. Assemble the report
      return {
        projectDetails: {
          id: project.id,
          name: project.name,
          description: project.description,
          status: project.status,
          riskLevel: project.riskLevel,
          owner: `${project.owner?.firstName} ${project.owner?.lastName}`,
        },
        budgetSummary,
        taskSummary,
        allocatedResources,
        riskSummary,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to generate project report.');
    }
  }

  async getTeamPerformanceReport() {
    try {
      // 1. Get aggregated task stats per user from the database
      const taskStatsRaw = await this.taskRepository
        .createQueryBuilder('task')
        .select('task.assignedToId', 'userId')
        .addSelect('COUNT(task.id)', 'totalTasks')
        .addSelect(
          `SUM(CASE WHEN task.status = :completedStatus THEN 1 ELSE 0 END)`,
          'completedTasks',
        )
        .addSelect(
          `SUM(CASE WHEN task.status = :completedStatus AND task.updatedAt <= task.dueDate THEN 1 ELSE 0 END)`,
          'onTimeTasks',
        )
        .addSelect(
          `SUM(CASE WHEN task.status != :completedStatus AND task.dueDate < NOW() THEN 1 ELSE 0 END)`,
          'overdueTasks',
        )
        .setParameter('completedStatus', TaskStatus.COMPLETED)
        .where('task.assignedToId IS NOT NULL')
        .groupBy('task.assignedToId')
        .getRawMany();

      // 2. Fetch user details for the report
      const userIds = taskStatsRaw.map((stat) => stat.userId);
      const users =
        userIds.length > 0
          ? await this.userRepository.find({ where: { id: In(userIds) } })
          : [];
      const userMap = new Map(users.map((user) => [user.id, user]));

      // 3. Combine user details with their performance stats
      return taskStatsRaw.map((stat) => {
        const user = userMap.get(stat.userId);
        const completed = parseInt(stat.completedTasks, 10) || 0;
        const onTime = parseInt(stat.onTimeTasks, 10) || 0;
        const onTimeRate = completed > 0 ? (onTime / completed) * 100 : 0;

        return {
          userId: stat.userId,
          userName: user ? `${user.firstName} ${user.lastName}` : 'Unknown User',
          totalTasks: parseInt(stat.totalTasks, 10) || 0,
          completedTasks: completed,
          overdueTasks: parseInt(stat.overdueTasks, 10) || 0,
          onTimeCompletionRate: Math.round(onTimeRate * 100) / 100,
        };
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to generate team performance report.',
      );
    }
  }
}