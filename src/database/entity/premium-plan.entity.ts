import { Column, Entity } from 'typeorm';
import { FreePlan } from './free-plan.entity';

@Entity('premium_plans')
export class PremiumPlan extends FreePlan {
  @Column({ type: 'boolean' })
  advancedAnalytics: boolean;
}