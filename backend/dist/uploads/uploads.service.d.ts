import { Repository } from 'typeorm';
import { Upload } from './entities/upload.entity';
import { StorageService } from './storage.service';
import { VerificationService } from '../verification/verification.service';
export declare class UploadsService {
    private uploadsRepository;
    private storageService;
    private verificationService;
    constructor(uploadsRepository: Repository<Upload>, storageService: StorageService, verificationService: VerificationService);
    private calculateHash;
    uploadScreenshot(file: Express.Multer.File, agentId: string, commitmentId: string): Promise<Upload>;
}
