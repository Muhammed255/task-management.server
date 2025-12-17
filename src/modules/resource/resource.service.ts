import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resource } from 'src/database/entity/resource.entity';
import { ProjectResource } from 'src/database/entity/project-resource.entity';
import { Project } from 'src/database/entity/project.entity';
import {
  CreateResourceDto,
  UpdateResourceDto,
  ResourceDto,
} from 'src/dto/resource.dto';
import {
  AllocateResourceDto,
  ProjectResourceDto,
} from 'src/dto/project-resource.dto';

@Injectable()
export class ResourceService {
  constructor(
    @InjectRepository(Resource)
    private readonly resourceRepository: Repository<Resource>,
    @InjectRepository(ProjectResource)
    private readonly projectResourceRepository: Repository<ProjectResource>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  async createResource(
    createResourceDto: CreateResourceDto,
  ): Promise<ResourceDto> {
    try {
      const resource = this.resourceRepository.create(createResourceDto);
      const savedResource = await this.resourceRepository.save(resource);
      return this.mapToDto(savedResource);
    } catch (error) {
      throw new InternalServerErrorException('Failed to create resource');
    }
  }

  async getAllResources(type?: string, isAvailable?: boolean): Promise<ResourceDto[]> {
    try {
      const queryBuilder = this.resourceRepository.createQueryBuilder('resource');

      if (type) {
        queryBuilder.andWhere('resource.type = :type', { type });
      }

      if (isAvailable !== undefined) {
        queryBuilder.andWhere('resource.isAvailable = :isAvailable', { isAvailable });
      }

      const resources = await queryBuilder.orderBy('resource.name', 'ASC').getMany();
      return resources.map((resource) => this.mapToDto(resource));
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch resources');
    }
  }

  async getResourceById(id: number): Promise<ResourceDto> {
    try {
      const resource = await this.resourceRepository.findOne({
        where: { id },
        relations: ['projectResources'],
      });

      if (!resource) {
        throw new NotFoundException(`Resource with ID ${id} not found`);
      }

      return this.mapToDto(resource);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch resource');
    }
  }

  async updateResource(
    id: number,
    updateResourceDto: UpdateResourceDto,
  ): Promise<ResourceDto> {
    try {
      const resource = await this.resourceRepository.findOne({ where: { id } });

      if (!resource) {
        throw new NotFoundException(`Resource with ID ${id} not found`);
      }

      Object.assign(resource, updateResourceDto);
      const updatedResource = await this.resourceRepository.save(resource);
      return this.mapToDto(updatedResource);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update resource');
    }
  }

  async deleteResource(id: number): Promise<void> {
    try {
      const result = await this.resourceRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Resource with ID ${id} not found`);
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete resource');
    }
  }

  async allocateResourceToProject(
    projectId: number,
    allocateResourceDto: AllocateResourceDto,
  ): Promise<ProjectResourceDto> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      const resource = await this.resourceRepository.findOne({
        where: { id: allocateResourceDto.resourceId },
      });

      if (!resource) {
        throw new NotFoundException(
          `Resource with ID ${allocateResourceDto.resourceId} not found`,
        );
      }

      if (!resource.isAvailable) {
        throw new BadRequestException('Resource is not available');
      }

      if (resource.quantity < allocateResourceDto.quantityAllocated) {
        throw new BadRequestException(
          `Insufficient resource quantity. Available: ${resource.quantity}, Requested: ${allocateResourceDto.quantityAllocated}`,
        );
      }

      const projectResource = this.projectResourceRepository.create({
        project,
        resource,
        quantityAllocated: allocateResourceDto.quantityAllocated,
        allocationStartDate: allocateResourceDto.allocationStartDate,
        allocationEndDate: allocateResourceDto.allocationEndDate,
      });

      const savedAllocation = await this.projectResourceRepository.save(projectResource);
      return this.mapProjectResourceToDto(savedAllocation);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to allocate resource to project');
    }
  }

  async getProjectResources(projectId: number): Promise<ProjectResourceDto[]> {
    try {
      const project = await this.projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID ${projectId} not found`);
      }

      const allocations = await this.projectResourceRepository.find({
        where: { project: { id: projectId } },
        relations: ['resource'],
      });

      return allocations.map((allocation) =>
        this.mapProjectResourceToDto(allocation),
      );
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch project resources');
    }
  }

  async removeResourceFromProject(
    projectId: number,
    resourceId: number,
  ): Promise<void> {
    try {
      const allocation = await this.projectResourceRepository.findOne({
        where: {
          project: { id: projectId },
          resource: { id: resourceId },
        },
      });

      if (!allocation) {
        throw new NotFoundException(
          `Resource allocation not found for project ${projectId} and resource ${resourceId}`,
        );
      }

      await this.projectResourceRepository.remove(allocation);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to remove resource from project',
      );
    }
  }

  async checkResourceAvailability(type?: string): Promise<ResourceDto[]> {
    try {
      const queryBuilder = this.resourceRepository
        .createQueryBuilder('resource')
        .where('resource.isAvailable = :isAvailable', { isAvailable: true })
        .andWhere('resource.quantity > 0');

      if (type) {
        queryBuilder.andWhere('resource.type = :type', { type });
      }

      const availableResources = await queryBuilder
        .orderBy('resource.type', 'ASC')
        .addOrderBy('resource.name', 'ASC')
        .getMany();

      return availableResources.map((resource) => this.mapToDto(resource));
    } catch (error) {
      throw new InternalServerErrorException('Failed to check resource availability');
    }
  }

  private mapToDto(resource: Resource): ResourceDto {
    return {
      id: resource.id,
      name: resource.name,
      type: resource.type,
      description: resource.description,
      quantity: resource.quantity,
      isAvailable: resource.isAvailable,
      costPerUnit: resource.costPerUnit,
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt,
    };
  }

  private mapProjectResourceToDto(
    projectResource: ProjectResource,
  ): ProjectResourceDto {
    return {
      id: projectResource.id,
      quantityAllocated: projectResource.quantityAllocated,
      allocationStartDate: projectResource.allocationStartDate,
      allocationEndDate: projectResource.allocationEndDate,
      createdAt: projectResource.createdAt,
      projectId: projectResource.project?.id,
      resourceId: projectResource.resource?.id,
    };
  }
}
