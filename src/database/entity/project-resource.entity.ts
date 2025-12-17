import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Project } from './project.entity';
import { Resource } from './resource.entity';

@Entity('project_resources')
@Index(['allocationStartDate', 'allocationEndDate'])
export class ProjectResource {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', default: 1 })
  quantityAllocated: number;

  @Column({ type: 'date', nullable: true })
  allocationStartDate: Date;

  @Column({ type: 'date', nullable: true })
  allocationEndDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Project, (project) => project.projectResources)
  project: Project;

  @ManyToOne(() => Resource, (resource) => resource.projectResources)
  resource: Resource;
}
