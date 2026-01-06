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
exports.Upload = exports.VerificationStatus = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const view_commitment_entity_1 = require("../../campaigns/entities/view-commitment.entity");
var VerificationStatus;
(function (VerificationStatus) {
    VerificationStatus["PENDING"] = "pending";
    VerificationStatus["APPROVED"] = "approved";
    VerificationStatus["REJECTED"] = "rejected";
})(VerificationStatus || (exports.VerificationStatus = VerificationStatus = {}));
let Upload = class Upload {
};
exports.Upload = Upload;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Upload.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'commitment_id' }),
    __metadata("design:type", String)
], Upload.prototype, "commitmentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => view_commitment_entity_1.ViewCommitment),
    (0, typeorm_1.JoinColumn)({ name: 'commitment_id' }),
    __metadata("design:type", view_commitment_entity_1.ViewCommitment)
], Upload.prototype, "commitment", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'agent_id' }),
    __metadata("design:type", String)
], Upload.prototype, "agentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'agent_id' }),
    __metadata("design:type", user_entity_1.User)
], Upload.prototype, "agent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', type: 'text' }),
    __metadata("design:type", String)
], Upload.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_hash', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], Upload.prototype, "imageHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'detected_views', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Upload.prototype, "detectedViews", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'detected_timestamp', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Upload.prototype, "detectedTimestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: VerificationStatus,
        default: VerificationStatus.PENDING,
    }),
    __metadata("design:type", String)
], Upload.prototype, "verificationStatus", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Upload.prototype, "createdAt", void 0);
exports.Upload = Upload = __decorate([
    (0, typeorm_1.Entity)('uploads')
], Upload);
//# sourceMappingURL=upload.entity.js.map