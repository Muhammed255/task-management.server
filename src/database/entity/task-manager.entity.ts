import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Task } from './task.entity';
import { User } from './user.entity';

@Entity('task_managers')
export class TaskManager {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true })
  name: string;

  @OneToMany(() => User, user => user.taskManager)
  users: User[];

  @OneToMany(() => Task, task => task.taskManager)
  tasks: Task[];
}