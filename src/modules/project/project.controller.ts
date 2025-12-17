import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProjectService } from './project.service';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ProjectDto,
} from 'src/dto/project.dto';
import {
  CreateProjectBudgetDto,
  ProjectBudgetDto,
} from 'src/dto/project-budget.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';

@Controller('projects')
@ApiTags('Projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post('create')
  @AuthMember()
  @ApiOperation({ summary: 'Create a new project' })
  @ApiResponse({
    status: 201,
    description: 'Project created successfully',
    type: ProjectDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async createProject(
    @Body() createProjectDto: CreateProjectDto,
  ): Promise<{ message: string; result: ProjectDto }> {
    const result = await this.projectService.createProject(createProjectDto);
    return { message: 'Project created successfully', result };
  }

  @Get('list')
  @AuthMember()
  @ApiOperation({ summary: 'Get all projects' })
  @ApiQuery({
    name: 'userId',
    required: false,
    description: 'Filter by user ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects retrieved successfully',
    type: [ProjectDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllProjects(
    @Query('userId') userId?: number,
  ): Promise<{ message: string; result: ProjectDto[] }> {
    const result = await this.projectService.getAllProjects(userId);
    return { message: 'Projects retrieved successfully', result };
  }

  @Get('risky')
  @AuthMember()
  @ApiOperation({ summary: 'Get all risky projects (HIGH/CRITICAL risk level)' })
  @ApiResponse({
    status: 200,
    description: 'Risky projects retrieved successfully',
    type: [ProjectDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getRiskyProjects(): Promise<{ message: string; result: ProjectDto[] }> {
    const result = await this.projectService.getRiskyProjects();
    return { message: 'Risky projects retrieved successfully', result };
  }

  @Get('detail/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Get project by ID' })
  @ApiResponse({
    status: 200,
    description: 'Project retrieved successfully',
    type: ProjectDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getProjectById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string; result: ProjectDto }> {
    const result = await this.projectService.getProjectById(id);
    return { message: 'Project retrieved successfully', result };
  }

  @Put('update/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Update project' })
  @ApiResponse({
    status: 200,
    description: 'Project updated successfully',
    type: ProjectDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async updateProject(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProjectDto: UpdateProjectDto,
  ): Promise<{ message: string; result: ProjectDto }> {
    const result = await this.projectService.updateProject(id, updateProjectDto);
    return { message: 'Project updated successfully', result };
  }

  @Delete('delete/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Delete project' })
  @ApiResponse({ status: 200, description: 'Project deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async deleteProject(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.projectService.deleteProject(id);
    return { message: 'Project deleted successfully' };
  }

  @Get('budget/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Get project budget overview' })
  @ApiResponse({
    status: 200,
    description: 'Budget retrieved successfully',
    type: [ProjectBudgetDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getProjectBudget(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string; result: ProjectBudgetDto[] }> {
    const result = await this.projectService.getProjectBudgets(id);
    return { message: 'Budget retrieved successfully', result };
  }

  @Post('budget/add/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Add budget to project' })
  @ApiResponse({
    status: 201,
    description: 'Budget added successfully',
    type: ProjectBudgetDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async addProjectBudget(
    @Param('id', ParseIntPipe) id: number,
    @Body() createBudgetDto: CreateProjectBudgetDto,
  ): Promise<{ message: string; result: ProjectBudgetDto }> {
    const result = await this.projectService.addProjectBudget(id, createBudgetDto);
    return { message: 'Budget added successfully', result };
  }
}
