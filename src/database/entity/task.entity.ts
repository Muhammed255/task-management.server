import { TaskStatus } from 'src/enum/task-status.enum';
import {
	Column,
	CreateDateColumn,
	Entity,
	Index,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn
} from 'typeorm';
import { Analytics } from './analytics.entity';
import { Project } from './project.entity';
import { TaskManager } from './task-manager.entity';
import { User } from './user.entity';

@Entity('tasks')
@Index(['status'])
@Index(['dueDate'])
@Index(['priority'])
@Index(['status', 'dueDate'])
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar'})
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'enum', enum: TaskStatus })
  status: TaskStatus;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.tasks, { nullable: true })
  assignedTo: User;

  @ManyToOne(() => Project, (project) => project.tasks, { nullable: true })
  project: Project;

  @ManyToOne(() => TaskManager, (taskManager) => taskManager.tasks)
  taskManager: TaskManager;

	@OneToMany(() => Analytics, analytics => analytics.task)
  analytics: Analytics[];
}
