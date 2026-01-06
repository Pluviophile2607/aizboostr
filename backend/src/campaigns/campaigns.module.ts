import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { Campaign } from './entities/campaign.entity';
import { ViewCommitment } from './entities/view-commitment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Campaign, ViewCommitment])],
  controllers: [CampaignsController],
  providers: [CampaignsService],
})
export class CampaignsModule {}
