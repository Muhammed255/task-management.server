import { Controller, Get, Param, UseGuards, UseInterceptors } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { AnalyticsService } from './analytics.service';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthAdmin } from 'src/core/decorators/auth-admin';

@ApiTags('Analytics')
@AuthAdmin()
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('projects')
  @ApiOperation({ summary: 'Get project analytics' })
  @ApiResponse({
    status: 200,
    description: 'Returns project analytics data.',
  })
  async getProjectAnalytics() {
    const result = await this.analyticsService.getProjectAnalytics();
    return {message: 'Project analytics fetched successfully', result};
  }

  @Get('tasks')
  @ApiOperation({ summary: 'Get task completion analytics' })
  @ApiResponse({
    status: 200,
    description: 'Returns task completion analytics data.',
  })
  async getTaskAnalytics() {
    const result = await this.analyticsService.getTaskAnalytics();
    return {message: 'Task analytics fetched successfully', result};
  }

  @Get('resources')
  @ApiOperation({ summary: 'Get resource utilization analytics' })
  @ApiResponse({
    status: 200,
    description: 'Returns resource utilization analytics data.',
  })
  async getResourceAnalytics() {
    const result = await this.analyticsService.getResourceAnalytics();
    return {message: 'Resource analytics fetched successfully', result};
  }

  @Get('budget')
  @ApiOperation({ summary: 'Get budget analytics across projects' })
  @ApiResponse({
    status: 200,
    description: 'Returns budget analytics data.',
  })
  async getBudgetAnalytics() {
    const result = await this.analyticsService.getBudgetAnalytics();
    return {message: 'Budget analytics fetched successfully', result};
  }

  @Get('/reports/project/:id')
  @ApiOperation({ summary: 'Generate a detailed project report' })
  @ApiResponse({
    status: 200,
    description: 'Returns a detailed report for a specific project.',
  })
  async getProjectReport(@Param('id') id: string) {
    const result = await this.analyticsService.generateProjectReport(+id);
    return {message: 'Project report generated successfully', result};
  }

  @Get('/reports/team-performance')
  @ApiOperation({ summary: 'Generate a team performance report' })
  @ApiResponse({
    status: 200,
    description: 'Returns a report on team performance.',
  })
  async getTeamPerformanceReport() {
    const result = await this.analyticsService.getTeamPerformanceReport();
    return {message: 'Team performance report fetched successfully', result};
  }
}