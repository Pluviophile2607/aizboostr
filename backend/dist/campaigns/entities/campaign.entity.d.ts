import { User } from '../../users/entities/user.entity';
export declare enum CampaignStatus {
    ACTIVE = "active",
    PAUSED = "paused",
    CLOSED = "closed",
    COMPLETED = "completed"
}
export declare class Campaign {
    id: string;
    businessId: string;
    business: User;
    title: string;
    description: string;
    mediaUrl: string;
    totalViews: number;
    remainingViews: number;
    pricePerView: number;
    status: CampaignStatus;
    autoClose: boolean;
    startDate: Date;
    endDate: Date;
    createdAt: Date;
    updatedAt: Date;
}
