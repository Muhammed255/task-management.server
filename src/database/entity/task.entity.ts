import { TaskStatus } from 'src/enum/task-status.enum';
import {
	Column,
	Entity,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn
} from 'typeorm';
import { Analytics } from './analytics.entity';
import { TaskManager } from './task-manager.entity';
import { User } from './user.entity';

@Entity()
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

  @ManyToOne(() => User, (user) => user.tasks)
  assignedTo: User;

  @ManyToOne(() => TaskManager, (taskManager) => taskManager.tasks)
  taskManager: TaskManager;

	@OneToMany(() => Analytics, analytics => analytics.task)
  analytics: Analytics[];
}
