import { Repository } from 'typeorm';
import { Upload } from '../uploads/entities/upload.entity';
import { ViewCommitment } from '../campaigns/entities/view-commitment.entity';
export declare class VerificationService {
    private uploadsRepository;
    private commitmentsRepository;
    private readonly logger;
    constructor(uploadsRepository: Repository<Upload>, commitmentsRepository: Repository<ViewCommitment>);
    verifyUpload(uploadId: string): Promise<void>;
    private extractViewCount;
    private extractTimestamp;
}
