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
var VerificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const Tesseract = require("tesseract.js");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const upload_entity_1 = require("../uploads/entities/upload.entity");
const view_commitment_entity_1 = require("../campaigns/entities/view-commitment.entity");
let VerificationService = VerificationService_1 = class VerificationService {
    constructor(uploadsRepository, commitmentsRepository) {
        this.uploadsRepository = uploadsRepository;
        this.commitmentsRepository = commitmentsRepository;
        this.logger = new common_1.Logger(VerificationService_1.name);
    }
    async verifyUpload(uploadId) {
        const upload = await this.uploadsRepository.findOne({
            where: { id: uploadId },
            relations: ['commitment'],
        });
        if (!upload) {
            this.logger.error(`Upload not found: ${uploadId}`);
            return;
        }
        try {
            const filePath = path.join(process.cwd(), upload.imageUrl.replace(/^\//, ''));
            if (!fs.existsSync(filePath)) {
                throw new Error(`File not found at ${filePath}`);
            }
            const imageBuffer = await fs.promises.readFile(filePath);
            const processedImage = await sharp(imageBuffer)
                .grayscale()
                .normalize()
                .toBuffer();
            const { data: { text } } = await Tesseract.recognize(processedImage, 'eng');
            this.logger.debug(`OCR Text for ${upload.id}: ${text.substring(0, 100)}...`);
            const detectedViews = this.extractViewCount(text);
            const detectedTime = this.extractTimestamp(text, upload.createdAt);
            upload.detectedViews = detectedViews || 0;
            upload.detectedTimestamp = detectedTime;
            let status = upload_entity_1.VerificationStatus.REJECTED;
            if (detectedViews && detectedViews >= upload.commitment.committedViews) {
                if (detectedTime && detectedTime <= upload.commitment.deadlineTimestamp) {
                    status = upload_entity_1.VerificationStatus.APPROVED;
                }
                else if (!detectedTime) {
                    status = upload_entity_1.VerificationStatus.REJECTED;
                }
            }
            upload.verificationStatus = status;
            await this.uploadsRepository.save(upload);
            this.logger.log(`Verification completed for ${upload.id}: ${status}`);
        }
        catch (error) {
            this.logger.error(`Verification failed for ${uploadId}`, error.stack);
        }
    }
    extractViewCount(text) {
        const visualRegex = /(\d+)\s*views?/i;
        const match = text.match(visualRegex);
        if (match) {
            return parseInt(match[1], 10);
        }
        return null;
    }
    extractTimestamp(text, referenceDate) {
        if (/just now/i.test(text) || /now/i.test(text)) {
            return referenceDate;
        }
        return null;
    }
};
exports.VerificationService = VerificationService;
exports.VerificationService = VerificationService = VerificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(upload_entity_1.Upload)),
    __param(1, (0, typeorm_1.InjectRepository)(view_commitment_entity_1.ViewCommitment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], VerificationService);
//# sourceMappingURL=verification.service.js.map