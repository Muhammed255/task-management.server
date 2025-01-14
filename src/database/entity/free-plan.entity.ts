import { Column, Entity } from 'typeorm';
import { Analytics } from './analytics.entity';

@Entity()
export class FreePlan extends Analytics {
  @Column({ type: 'int' })
  maxUsers: number;

  @Column({ type: 'int' })
  maxTasks: number;
}