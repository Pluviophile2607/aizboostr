import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CommitViewsDto } from './dto/commit-views.dto';
export declare class CampaignsController {
    private readonly campaignsService;
    constructor(campaignsService: CampaignsService);
    create(createCampaignDto: CreateCampaignDto, req: any): Promise<import("./entities/campaign.entity").Campaign>;
    findAll(): Promise<import("./entities/campaign.entity").Campaign[]>;
    commitViews(id: string, commitViewsDto: CommitViewsDto, req: any): Promise<import("./entities/view-commitment.entity").ViewCommitment>;
}
