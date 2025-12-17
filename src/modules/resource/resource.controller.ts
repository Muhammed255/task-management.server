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
import { ResourceService } from './resource.service';
import {
  CreateResourceDto,
  UpdateResourceDto,
  ResourceDto,
} from 'src/dto/resource.dto';
import {
  AllocateResourceDto,
  ProjectResourceDto,
} from 'src/dto/project-resource.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { AccessTokenInterceptor } from 'src/core/interceptors/access-token.interceptor';
import { AuthMember } from 'src/core/decorators/auth-member';

@Controller('resources')
@ApiTags('Resources')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Post('create')
  @AuthMember()
  @ApiOperation({ summary: 'Create a new resource' })
  @ApiResponse({
    status: 201,
    description: 'Resource created successfully',
    type: ResourceDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createResource(
    @Body() createResourceDto: CreateResourceDto,
  ): Promise<{ message: string; result: ResourceDto }> {
    const result = await this.resourceService.createResource(createResourceDto);
    return { message: 'Resource created successfully', result };
  }

  @Get('list')
  @AuthMember()
  @ApiOperation({ summary: 'Get all resources' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by resource type' })
  @ApiQuery({ name: 'isAvailable', required: false, description: 'Filter by availability' })
  @ApiResponse({
    status: 200,
    description: 'Resources retrieved successfully',
    type: [ResourceDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllResources(
    @Query('type') type?: string,
    @Query('isAvailable') isAvailable?: boolean,
  ): Promise<{ message: string; result: ResourceDto[] }> {
    const result = await this.resourceService.getAllResources(type, isAvailable);
    return { message: 'Resources retrieved successfully', result };
  }

  @Get('availability')
  @AuthMember()
  @ApiOperation({ summary: 'Check resource availability' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by resource type' })
  @ApiResponse({
    status: 200,
    description: 'Available resources retrieved successfully',
    type: [ResourceDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async checkResourceAvailability(
    @Query('type') type?: string,
  ): Promise<{ message: string; result: ResourceDto[] }> {
    const result = await this.resourceService.checkResourceAvailability(type);
    return { message: 'Available resources retrieved successfully', result };
  }

  @Get('detail/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Get resource by ID' })
  @ApiResponse({
    status: 200,
    description: 'Resource retrieved successfully',
    type: ResourceDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  async getResourceById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string; result: ResourceDto }> {
    const result = await this.resourceService.getResourceById(id);
    return { message: 'Resource retrieved successfully', result };
  }

  @Put('update/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Update resource' })
  @ApiResponse({
    status: 200,
    description: 'Resource updated successfully',
    type: ResourceDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  async updateResource(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateResourceDto: UpdateResourceDto,
  ): Promise<{ message: string; result: ResourceDto }> {
    const result = await this.resourceService.updateResource(id, updateResourceDto);
    return { message: 'Resource updated successfully', result };
  }

  @Delete('delete/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Delete resource' })
  @ApiResponse({ status: 200, description: 'Resource deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  async deleteResource(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.resourceService.deleteResource(id);
    return { message: 'Resource deleted successfully' };
  }

  @Post('allocate/project/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Allocate resource to project' })
  @ApiResponse({
    status: 201,
    description: 'Resource allocated successfully',
    type: ProjectResourceDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project or resource not found' })
  @ApiResponse({ status: 400, description: 'Resource not available or insufficient quantity' })
  async allocateResourceToProject(
    @Param('id', ParseIntPipe) projectId: number,
    @Body() allocateResourceDto: AllocateResourceDto,
  ): Promise<{ message: string; result: ProjectResourceDto }> {
    const result = await this.resourceService.allocateResourceToProject(
      projectId,
      allocateResourceDto,
    );
    return { message: 'Resource allocated successfully', result };
  }

  @Get('list/project/:id')
  @AuthMember()
  @ApiOperation({ summary: 'Get all resources allocated to a project' })
  @ApiResponse({
    status: 200,
    description: 'Project resources retrieved successfully',
    type: [ProjectResourceDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getProjectResources(
    @Param('id', ParseIntPipe) projectId: number,
  ): Promise<{ message: string; result: ProjectResourceDto[] }> {
    const result = await this.resourceService.getProjectResources(projectId);
    return { message: 'Project resources retrieved successfully', result };
  }

  @Delete('remove/project/:projectId/resource/:resourceId')
  @AuthMember()
  @ApiOperation({ summary: 'Remove resource from project' })
  @ApiResponse({
    status: 200,
    description: 'Resource removed from project successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Resource allocation not found' })
  async removeResourceFromProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Param('resourceId', ParseIntPipe) resourceId: number,
  ): Promise<{ message: string }> {
    await this.resourceService.removeResourceFromProject(
      projectId,
      resourceId,
    );
    return { message: 'Resource removed from project successfully' };
  }
}
