import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProjectBudget } from './project-budget.entity';
import { ProjectResource } from './project-resource.entity';
import { RiskAssessment } from './risk-assessment.entity';
import { Task } from './task.entity';
import { User } from './user.entity';
import { ProjectStatus } from 'src/core/enums/project-status.enum';
import { RiskLevel } from 'src/core/enums/risk-level.enum';

@Entity('projects')
@Index(['status'])
@Index(['riskLevel'])
@Index(['startDate', 'endDate'])
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ProjectStatus, default: ProjectStatus.PLANNING })
  status: ProjectStatus;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'enum', enum: RiskLevel, default: RiskLevel.LOW })
  riskLevel: RiskLevel;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.ownedProjects)
  owner: User;

  @OneToMany(() => Task, (task) => task.project)
  tasks: Task[];

  @OneToMany(() => ProjectBudget, (budget) => budget.project)
  budgets: ProjectBudget[];

  @OneToMany(() => ProjectResource, (projectResource) => projectResource.project)
  projectResources: ProjectResource[];

  @OneToMany(() => RiskAssessment, (riskAssessment) => riskAssessment.project)
  riskAssessments: RiskAssessment[];
}
