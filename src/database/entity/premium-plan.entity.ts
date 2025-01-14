import { Column, Entity } from 'typeorm';
import { FreePlan } from './free-plan.entity';

@Entity()
export class PremiumPlan extends FreePlan {
  @Column({ type: 'boolean' })
  advancedAnalytics: boolean;
}