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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewCommitment = exports.CommitmentStatus = void 0;
const typeorm_1 = require("typeorm");
const campaign_entity_1 = require("./campaign.entity");
const user_entity_1 = require("../../users/entities/user.entity");
var CommitmentStatus;
(function (CommitmentStatus) {
    CommitmentStatus["ACTIVE"] = "active";
    CommitmentStatus["FULFILLED"] = "fulfilled";
    CommitmentStatus["FAILED"] = "failed";
    CommitmentStatus["EXPIRED"] = "expired";
})(CommitmentStatus || (exports.CommitmentStatus = CommitmentStatus = {}));
let ViewCommitment = class ViewCommitment {
};
exports.ViewCommitment = ViewCommitment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ViewCommitment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'campaign_id' }),
    __metadata("design:type", String)
], ViewCommitment.prototype, "campaignId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => campaign_entity_1.Campaign),
    (0, typeorm_1.JoinColumn)({ name: 'campaign_id' }),
    __metadata("design:type", campaign_entity_1.Campaign)
], ViewCommitment.prototype, "campaign", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'agent_id' }),
    __metadata("design:type", String)
], ViewCommitment.prototype, "agentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'agent_id' }),
    __metadata("design:type", user_entity_1.User)
], ViewCommitment.prototype, "agent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'committed_views', type: 'int' }),
    __metadata("design:type", Number)
], ViewCommitment.prototype, "committedViews", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'committed_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", Date)
], ViewCommitment.prototype, "committedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'deadline_timestamp', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ViewCommitment.prototype, "deadlineTimestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: CommitmentStatus,
        default: CommitmentStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], ViewCommitment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'attempt_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ViewCommitment.prototype, "attemptCount", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ViewCommitment.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ViewCommitment.prototype, "updatedAt", void 0);
exports.ViewCommitment = ViewCommitment = __decorate([
    (0, typeorm_1.Entity)('view_commitments')
], ViewCommitment);
//# sourceMappingURL=view-commitment.entity.js.map