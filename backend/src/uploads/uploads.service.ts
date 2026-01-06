import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Upload } from './entities/upload.entity';
import { StorageService } from './storage.service';
import { VerificationService } from '../verification/verification.service';
import * as crypto from 'crypto';
import * as sharp from 'sharp';

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Upload)
    private uploadsRepository: Repository<Upload>,
    private storageService: StorageService,
    private verificationService: VerificationService,
  ) {}

  private calculateHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  async uploadScreenshot(file: Express.Multer.File, agentId: string, commitmentId: string) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // 1. Calculate Hash
    const imageHash = this.calculateHash(file.buffer);

    // 2. Check for Duplicates
    const duplicate = await this.uploadsRepository.findOne({
      where: { imageHash },
    });

    if (duplicate) {
      throw new ConflictException('This screenshot has already been uploaded.');
    }

    // 3. Process Image (Verify it is an image and maybe resize/convert if needed)
    // Basic check using sharp
    try {
        await sharp(file.buffer).metadata();
    } catch (e) {
        throw new BadRequestException('Invalid image file');
    }

    // 4. Store File
    const imageUrl = await this.storageService.upload(file);

    // 5. Create Record
    const upload = this.uploadsRepository.create({
      agentId,
      commitmentId,
      imageUrl,
      imageHash,
    });

    const savedUpload = await this.uploadsRepository.save(upload);
    
    // Trigger Async Verification
    this.verificationService.verifyUpload(savedUpload.id);

    return savedUpload;
  }
}
