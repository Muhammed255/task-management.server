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
import { RiskService } from './risk.service';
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
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';

@Controller('risk')
@ApiTags('Risk Management')
@AuthMember()
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  // Risk Criteria Endpoints
  @Post('criteria/create')
  @ApiOperation({ summary: 'Create risk criteria' })
  @ApiResponse({
    status: 201,
    description: 'Risk criteria created successfully',
    type: RiskCriteriaDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createRiskCriteria(
    @Body() createCriteriaDto: CreateRiskCriteriaDto,
  ): Promise<{ message: string; result: RiskCriteriaDto }> {
    const result = await this.riskService.createRiskCriteria(createCriteriaDto);
    return { message: 'Risk criteria created successfully', result };
  }

  @Get('criteria/list')
  @ApiOperation({ summary: 'Get all risk criteria' })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filter by active status',
  })
  @ApiResponse({
    status: 200,
    description: 'Risk criteria retrieved successfully',
    type: [RiskCriteriaDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllRiskCriteria(
    @Query('isActive') isActive?: boolean,
  ): Promise<{ message: string; result: RiskCriteriaDto[] }> {
    const result = await this.riskService.getAllRiskCriteria(isActive);
    return { message: 'Risk criteria retrieved successfully', result };
  }

  @Get('criteria/detail/:id')
  @ApiOperation({ summary: 'Get risk criteria by ID' })
  @ApiResponse({
    status: 200,
    description: 'Risk criteria retrieved successfully',
    type: RiskCriteriaDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Risk criteria not found' })
  async getRiskCriteriaById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string; result: RiskCriteriaDto }> {
    const result = await this.riskService.getRiskCriteriaById(id);
    return { message: 'Risk criteria retrieved successfully', result };
  }

  @Put('criteria/update/:id')
  @ApiOperation({ summary: 'Update risk criteria' })
  @ApiResponse({
    status: 200,
    description: 'Risk criteria updated successfully',
    type: RiskCriteriaDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Risk criteria not found' })
  async updateRiskCriteria(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCriteriaDto: UpdateRiskCriteriaDto,
  ): Promise<{ message: string; result: RiskCriteriaDto }> {
    const result = await this.riskService.updateRiskCriteria(id, updateCriteriaDto);
    return { message: 'Risk criteria updated successfully', result };
  }

  @Delete('criteria/delete/:id')
  @ApiOperation({ summary: 'Delete risk criteria' })
  @ApiResponse({ status: 200, description: 'Risk criteria deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Risk criteria not found' })
  async deleteRiskCriteria(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.riskService.deleteRiskCriteria(id);
    return { message: 'Risk criteria deleted successfully' };
  }

  // Risk Assessment Endpoints
  @Post('assessment/create')
  @ApiOperation({ summary: 'Create risk assessment' })
  @ApiResponse({
    status: 201,
    description: 'Risk assessment created successfully',
    type: RiskAssessmentDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project, criteria, or user not found' })
  async createRiskAssessment(
    @Body() createAssessmentDto: CreateRiskAssessmentDto,
  ): Promise<{ message: string; result: RiskAssessmentDto }> {
    const result = await this.riskService.createRiskAssessment(createAssessmentDto);
    return { message: 'Risk assessment created successfully', result };
  }

  @Get('assessment/list/project/:id')
  @ApiOperation({ summary: 'Get all risk assessments for a project' })
  @ApiResponse({
    status: 200,
    description: 'Risk assessments retrieved successfully',
    type: [RiskAssessmentDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getProjectRiskAssessments(
    @Param('id', ParseIntPipe) projectId: number,
  ): Promise<{ message: string; result: RiskAssessmentDto[] }> {
    const result = await this.riskService.getProjectRiskAssessments(projectId);
    return { message: 'Risk assessments retrieved successfully', result };
  }

  @Put('assessment/update/:id')
  @ApiOperation({ summary: 'Update risk assessment' })
  @ApiResponse({
    status: 200,
    description: 'Risk assessment updated successfully',
    type: RiskAssessmentDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Risk assessment not found' })
  async updateRiskAssessment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAssessmentDto: UpdateRiskAssessmentDto,
  ): Promise<{ message: string; result: RiskAssessmentDto }> {
    const result = await this.riskService.updateRiskAssessment(id, updateAssessmentDto);
    return { message: 'Risk assessment updated successfully', result };
  }

  @Put('project/:id/recalculate-risk')
  @ApiOperation({ summary: 'Recalculate and update project risk level' })
  @ApiResponse({
    status: 200,
    description: 'Project risk level updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async updateProjectRiskLevel(
    @Param('id', ParseIntPipe) projectId: number,
  ): Promise<{ message: string }> {
    await this.riskService.updateProjectRiskLevel(projectId);
    return { message: 'Project risk level updated successfully' };
  }
}
