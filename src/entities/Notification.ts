import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './User';

export enum NotificationType {
  COMPLAINT_STATUS = 'complaint_status',
  ONBOARDING_REMINDER = 'onboarding_reminder',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  user_id: number;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'boolean', default: false })
  is_sent: boolean;

  // Track which onboarding stage and reminder number (for deduplication)
  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    complaint_id?: number;
    old_status?: string;
    new_status?: string;
    onboarding_stage?: number;
    reminder_number?: number;
  };

  @CreateDateColumn()
  created_at: Date;

  // Relationship
  @ManyToOne(() => User, (user) => user.notifications)
  @JoinColumn({ name: 'user_id' })
  user: User;
}