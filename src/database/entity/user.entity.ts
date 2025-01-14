import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { TaskManager } from './task-manager.entity';
import { Task } from './task.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  username: string;

  @Column({ type: 'varchar' })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'varchar' })
  plan: string;

  @OneToMany(() => Task, task => task.assignedTo)
  tasks: Task[];

  @ManyToOne(() => TaskManager, taskManager => taskManager.users)
  taskManager: TaskManager;
}
