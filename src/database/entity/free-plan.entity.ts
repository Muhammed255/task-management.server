import { Column, Entity } from 'typeorm';
import { Analytics } from './analytics.entity';

@Entity('free_plans')
export class FreePlan extends Analytics {
  @Column({ type: 'int' })
  maxUsers: number;

  @Column({ type: 'int' })
  maxTasks: number;
}