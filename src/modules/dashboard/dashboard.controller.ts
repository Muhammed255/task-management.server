import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { AuthMember } from 'src/core/decorators/auth-member';
import { ProjectRisk } from './dashboard.service';

@ApiTags('Dashboard')
@AuthMember()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * Get project summary statistics
   */
  @Get('project-summary')
  @ApiOperation({ summary: 'Get project summary statistics' })
  @ApiResponse({
    status: 200,
    description: 'Returns project summary data',
  })
  async getProjectSummary() {
    const result = await this.dashboardService.getProjectSummary();
    return { message: 'Project summary fetched successfully', result };
  }

  /**
   * Get team performance metrics
   */
  @Get('team-performance')
  @ApiOperation({ summary: 'Get team performance metrics' })
  @ApiResponse({
    status: 200,
    description: 'Returns team performance data',
  })
  async getTeamPerformance() {
    const result = await this.dashboardService.getTeamPerformance();
    return { message: 'Team performance fetched successfully', result };
  }

  /**
   * Get recent activities
   */
  @Get('activities')
  @ApiOperation({ summary: 'Get recent activities' })
  @ApiResponse({
    status: 200,
    description: 'Returns recent activities',
  })
  async getActivities() {
    const result = await this.dashboardService.getActivities();
    return { message: 'Activities fetched successfully', result };
  }

  /**
   * Get resource allocation overview
   */
  @Get('resources')
  @ApiOperation({ summary: 'Get resource allocation overview' })
  @ApiResponse({
    status: 200,
    description: 'Returns resource allocation data',
  })
  async getResourceAllocations() {
    const result = await this.dashboardService.getResourceAllocations();
    return { message: 'Resource allocations fetched successfully', result };
  }

  /**
   * Get budget overview
   */
  @Get('budget')
  @ApiOperation({ summary: 'Get budget overview' })
  @ApiResponse({
    status: 200,
    description: 'Returns budget overview data',
  })
  async getProjectBudgetOverview() {
    const result = await this.dashboardService.getBudgetOverview();
    return { message: 'Budget overview fetched successfully', result };
  }

  /**
   * Get project risks
   */
  @Get('project-risks')
  @ApiOperation({ summary: 'Get project risks' })
  @ApiResponse({
    status: 200,
    description: 'Returns project risks data'
  })
  async getProjectRisks() {
    const result = await this.dashboardService.getProjectRisks();
    return { message: 'Project risks fetched successfully', result };
  }
}
