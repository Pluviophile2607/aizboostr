import { User } from '../../users/entities/user.entity';
import { ViewCommitment } from '../../campaigns/entities/view-commitment.entity';
export declare enum VerificationStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected"
}
export declare class Upload {
    id: string;
    commitmentId: string;
    commitment: ViewCommitment;
    agentId: string;
    agent: User;
    imageUrl: string;
    imageHash: string;
    detectedViews: number;
    detectedTimestamp: Date;
    verificationStatus: VerificationStatus;
    createdAt: Date;
}
