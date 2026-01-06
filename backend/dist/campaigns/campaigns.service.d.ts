import { DataSource, Repository } from 'typeorm';
import { Campaign } from './entities/campaign.entity';
import { ViewCommitment } from './entities/view-commitment.entity';
import { CreateCampaignDto } from './dto/create-campaign.dto';
export declare class CampaignsService {
    private campaignsRepository;
    private commitmentsRepository;
    private dataSource;
    constructor(campaignsRepository: Repository<Campaign>, commitmentsRepository: Repository<ViewCommitment>, dataSource: DataSource);
    create(createCampaignDto: CreateCampaignDto, businessId: string): Promise<Campaign>;
    findAllActive(): Promise<Campaign[]>;
    findOne(id: string): Promise<Campaign>;
    commitViews(campaignId: string, amount: number, agentId: string): Promise<ViewCommitment>;
}
