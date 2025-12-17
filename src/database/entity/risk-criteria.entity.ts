import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RiskAssessment } from './risk-assessment.entity';
import { CriteriaType } from 'src/core/enums';

@Entity('risk_criteria')
@Index(['type'])
@Index(['isActive'])
@Index(['type', 'isActive'])
export class RiskCriteria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'enum', enum: CriteriaType })
  type: CriteriaType;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', default: 1 })
  weightage: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  threshold: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => RiskAssessment, (riskAssessment) => riskAssessment.criteria)
  riskAssessments: RiskAssessment[];
}
