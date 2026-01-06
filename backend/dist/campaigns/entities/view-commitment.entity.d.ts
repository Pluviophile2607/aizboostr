import { Campaign } from './campaign.entity';
import { User } from '../../users/entities/user.entity';
export declare enum CommitmentStatus {
    ACTIVE = "active",
    FULFILLED = "fulfilled",
    FAILED = "failed",
    EXPIRED = "expired"
}
export declare class ViewCommitment {
    id: string;
    campaignId: string;
    campaign: Campaign;
    agentId: string;
    agent: User;
    committedViews: number;
    committedAt: Date;
    deadlineTimestamp: Date;
    status: CommitmentStatus;
    attemptCount: number;
    createdAt: Date;
    updatedAt: Date;
}
