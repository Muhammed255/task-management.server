import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('premium_features')
export class PremiumFeature {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;
}