import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Task } from './task.entity';

@Entity('analytics')
@Index(['startDate', 'endDate'])
export class Analytics {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  completedTasks: number;

  @Column({ type: 'int' })
  overdueTasks: number;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'int' })
  duration: number;

	@ManyToOne(() => Task, task => task.analytics)
  task: Task;
}