import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Campaign } from './campaign.entity';
import { User } from '../../users/entities/user.entity';

export enum CommitmentStatus {
  ACTIVE = 'active',
  FULFILLED = 'fulfilled',
  FAILED = 'failed',
  EXPIRED = 'expired',
}

@Entity('view_commitments')
export class ViewCommitment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id' })
  campaignId: string;

  @ManyToOne(() => Campaign)
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;

  @Column({ name: 'agent_id' })
  agentId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @Column({ name: 'committed_views', type: 'int' })
  committedViews: number;

  @Column({ name: 'committed_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  committedAt: Date;

  @Column({ name: 'deadline_timestamp', type: 'timestamptz' })
  deadlineTimestamp: Date;

  @Column({
    type: 'enum',
    enum: CommitmentStatus,
    default: CommitmentStatus.ACTIVE,
  })
  status: CommitmentStatus;

  @Column({ name: 'attempt_count', type: 'int', default: 0 })
  attemptCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
