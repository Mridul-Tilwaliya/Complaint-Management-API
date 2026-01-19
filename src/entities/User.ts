import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Complaint } from './Complaint';
import { Notification } from './Notification';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'integer', default: 0 })
  onboarding_stage: number;

  @Column({ type: 'boolean', default: false })
  onboarding_complete: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Track when user moved to current onboarding stage
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  stage_entered_at: Date;

  // Relationships
  @OneToMany(() => Complaint, (complaint) => complaint.user)
  complaints: Complaint[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];
}