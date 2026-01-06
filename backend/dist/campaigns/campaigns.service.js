"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const campaign_entity_1 = require("./entities/campaign.entity");
const view_commitment_entity_1 = require("./entities/view-commitment.entity");
let CampaignsService = class CampaignsService {
    constructor(campaignsRepository, commitmentsRepository, dataSource) {
        this.campaignsRepository = campaignsRepository;
        this.commitmentsRepository = commitmentsRepository;
        this.dataSource = dataSource;
    }
    async create(createCampaignDto, businessId) {
        const campaign = this.campaignsRepository.create(Object.assign(Object.assign({}, createCampaignDto), { remainingViews: createCampaignDto.totalViews, businessId, status: campaign_entity_1.CampaignStatus.ACTIVE }));
        return this.campaignsRepository.save(campaign);
    }
    async findAllActive() {
        return this.campaignsRepository.find({
            where: {
                status: campaign_entity_1.CampaignStatus.ACTIVE,
            },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id) {
        return this.campaignsRepository.findOne({ where: { id } });
    }
    async commitViews(campaignId, amount, agentId) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const campaign = await queryRunner.manager.findOne(campaign_entity_1.Campaign, {
                where: { id: campaignId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!campaign) {
                throw new common_1.NotFoundException('Campaign not found');
            }
            if (campaign.status !== campaign_entity_1.CampaignStatus.ACTIVE) {
                throw new common_1.BadRequestException('Campaign is not active');
            }
            if (campaign.remainingViews < amount) {
                throw new common_1.BadRequestException(`Not enough views remaining. Only ${campaign.remainingViews} left.`);
            }
            campaign.remainingViews -= amount;
            await queryRunner.manager.save(campaign);
            const commitment = new view_commitment_entity_1.ViewCommitment();
            commitment.campaign = campaign;
            commitment.agentId = agentId;
            commitment.committedViews = amount;
            commitment.deadlineTimestamp = new Date(Date.now() + 24 * 60 * 60 * 1000);
            commitment.status = view_commitment_entity_1.CommitmentStatus.ACTIVE;
            const savedCommitment = await queryRunner.manager.save(commitment);
            await queryRunner.commitTransaction();
            return savedCommitment;
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.CampaignsService = CampaignsService;
exports.CampaignsService = CampaignsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(campaign_entity_1.Campaign)),
    __param(1, (0, typeorm_1.InjectRepository)(view_commitment_entity_1.ViewCommitment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], CampaignsService);
//# sourceMappingURL=campaigns.service.js.map