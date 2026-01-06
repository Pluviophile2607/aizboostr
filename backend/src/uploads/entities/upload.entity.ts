import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ViewCommitment } from '../../campaigns/entities/view-commitment.entity';

export enum VerificationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('uploads')
export class Upload {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'commitment_id' })
  commitmentId: string;

  @ManyToOne(() => ViewCommitment)
  @JoinColumn({ name: 'commitment_id' })
  commitment: ViewCommitment;

  @Column({ name: 'agent_id' })
  agentId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @Column({ name: 'image_url', type: 'text' })
  imageUrl: string;
  
  // New column for deduplication (handled in code logic mostly, but good to store)
  @Column({ name: 'image_hash', type: 'varchar', length: 64, nullable: true })
  imageHash: string;

  @Column({ name: 'detected_views', type: 'int', nullable: true })
  detectedViews: number;

  @Column({ name: 'detected_timestamp', type: 'timestamptz', nullable: true })
  detectedTimestamp: Date;

  @Column({
    type: 'enum',
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
  })
  verificationStatus: VerificationStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
