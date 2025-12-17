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
import { RiskCriteria } from './risk-criteria.entity';
import { User } from './user.entity';
import { AssessmentStatus } from 'src/core/enums';

@Entity('risk_assessments')
@Index(['status'])
@Index(['assessmentDate'])
@Index(['status', 'assessmentDate'])
export class RiskAssessment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  score: number;

  @Column({ type: 'text', nullable: true })
  findings: string;

  @Column({ type: 'text', nullable: true })
  mitigationPlan: string;

  @Column({ type: 'enum', enum: AssessmentStatus, default: AssessmentStatus.PENDING })
  status: AssessmentStatus;

  @Column({ type: 'date' })
  assessmentDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Project, (project) => project.riskAssessments)
  project: Project;

  @ManyToOne(() => RiskCriteria, (criteria) => criteria.riskAssessments)
  criteria: RiskCriteria;

  @ManyToOne(() => User, (user) => user.riskAssessments)
  assessedBy: User;
}
