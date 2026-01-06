import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, LessThan } from 'typeorm';
import { Campaign, CampaignStatus } from './entities/campaign.entity';
import { ViewCommitment, CommitmentStatus } from './entities/view-commitment.entity';
import { CreateCampaignDto } from './dto/create-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectRepository(Campaign)
    private campaignsRepository: Repository<Campaign>,
    @InjectRepository(ViewCommitment)
    private commitmentsRepository: Repository<ViewCommitment>,
    private dataSource: DataSource,
  ) {}

  async create(createCampaignDto: CreateCampaignDto, businessId: string): Promise<Campaign> {
    const campaign = this.campaignsRepository.create({
      ...createCampaignDto,
      remainingViews: createCampaignDto.totalViews,
      businessId,
      status: CampaignStatus.ACTIVE,
    });
    return this.campaignsRepository.save(campaign);
  }

  async findAllActive(): Promise<Campaign[]> {
    return this.campaignsRepository.find({
      where: {
        status: CampaignStatus.ACTIVE,
        // We could also filter remainingViews > 0, but status should handle logic
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Campaign> {
    return this.campaignsRepository.findOne({ where: { id } });
  }

  // TRANSACTIONAL VIEW ALLOCATION (FCFS)
  async commitViews(campaignId: string, amount: number, agentId: string) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Lock the Campaign Row (Pessimistic Write = FOR UPDATE)
      const campaign = await queryRunner.manager.findOne(Campaign, {
        where: { id: campaignId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!campaign) {
        throw new NotFoundException('Campaign not found');
      }

      if (campaign.status !== CampaignStatus.ACTIVE) {
        throw new BadRequestException('Campaign is not active');
      }

      // 2. Validate remaining views
      if (campaign.remainingViews < amount) {
        throw new BadRequestException(`Not enough views remaining. Only ${campaign.remainingViews} left.`);
      }

      // 3. Deduct views
      campaign.remainingViews -= amount;
      
      // Auto-close logic check (optional, but good to have)
      // if (campaign.remainingViews === 0 && campaign.autoClose) {
      //   campaign.status = CampaignStatus.CLOSED; // Or keep active but empty?
      // }

      await queryRunner.manager.save(campaign);

      // 4. Create Commitment Record
      const commitment = new ViewCommitment();
      commitment.campaign = campaign;
      commitment.agentId = agentId;
      commitment.committedViews = amount;
      commitment.deadlineTimestamp = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
      commitment.status = CommitmentStatus.ACTIVE;

      const savedCommitment = await queryRunner.manager.save(commitment);

      await queryRunner.commitTransaction();
      return savedCommitment;

    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
