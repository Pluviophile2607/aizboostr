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
exports.UploadsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const upload_entity_1 = require("./entities/upload.entity");
const storage_service_1 = require("./storage.service");
const verification_service_1 = require("../verification/verification.service");
const crypto = require("crypto");
const sharp = require("sharp");
let UploadsService = class UploadsService {
    constructor(uploadsRepository, storageService, verificationService) {
        this.uploadsRepository = uploadsRepository;
        this.storageService = storageService;
        this.verificationService = verificationService;
    }
    calculateHash(buffer) {
        return crypto.createHash('sha256').update(buffer).digest('hex');
    }
    async uploadScreenshot(file, agentId, commitmentId) {
        if (!file) {
            throw new common_1.BadRequestException('No file uploaded');
        }
        const imageHash = this.calculateHash(file.buffer);
        const duplicate = await this.uploadsRepository.findOne({
            where: { imageHash },
        });
        if (duplicate) {
            throw new common_1.ConflictException('This screenshot has already been uploaded.');
        }
        try {
            await sharp(file.buffer).metadata();
        }
        catch (e) {
            throw new common_1.BadRequestException('Invalid image file');
        }
        const imageUrl = await this.storageService.upload(file);
        const upload = this.uploadsRepository.create({
            agentId,
            commitmentId,
            imageUrl,
            imageHash,
        });
        const savedUpload = await this.uploadsRepository.save(upload);
        this.verificationService.verifyUpload(savedUpload.id);
        return savedUpload;
    }
};
exports.UploadsService = UploadsService;
exports.UploadsService = UploadsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(upload_entity_1.Upload)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        storage_service_1.StorageService,
        verification_service_1.VerificationService])
], UploadsService);
//# sourceMappingURL=uploads.service.js.map