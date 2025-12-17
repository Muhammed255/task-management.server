import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Project } from './project.entity';
import { BudgetCategory } from 'src/core/enums';

@Entity('project_budgets')
@Index(['category'])
export class ProjectBudget {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: BudgetCategory })
  category: BudgetCategory;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  allocatedAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  spentAmount: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Project, (project) => project.budgets)
  project: Project;
}
