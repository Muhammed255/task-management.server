import { Column, Entity, Index, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Notification } from './notification.entity';
import { Project } from './project.entity';
import { RiskAssessment } from './risk-assessment.entity';
import { TaskManager } from './task-manager.entity';
import { Task } from './task.entity';
import { UserRole } from '../../core/enums/user-role.enum';

@Entity('users')
@Index(['email'])
@Index(['username'])
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true })
  username: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'varchar', nullable: true })
  firstName?: string;

  @Column({ type: 'varchar', nullable: true })
  lastName?: string;

  @Column({ type: 'varchar', nullable: true})
  plan: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @OneToMany(() => Task, task => task.assignedTo)
  tasks: Task[];

  @OneToMany(() => Project, project => project.owner)
  ownedProjects: Project[];

  @OneToMany(() => Notification, notification => notification.user)
  notifications: Notification[];

  @OneToMany(() => RiskAssessment, riskAssessment => riskAssessment.assessedBy)
  riskAssessments: RiskAssessment[];

  @ManyToOne(() => TaskManager, taskManager => taskManager.users)
  taskManager: TaskManager;
}
