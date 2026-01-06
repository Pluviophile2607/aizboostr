import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as Tesseract from 'tesseract.js';
import * as sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';
import { Upload, VerificationStatus } from '../uploads/entities/upload.entity';
import { ViewCommitment } from '../campaigns/entities/view-commitment.entity';

@Injectable()
export class VerificationService {
  private readonly logger = new Logger(VerificationService.name);

  constructor(
    @InjectRepository(Upload)
    private uploadsRepository: Repository<Upload>,
    @InjectRepository(ViewCommitment)
    private commitmentsRepository: Repository<ViewCommitment>,
  ) {}

  async verifyUpload(uploadId: string) {
    const upload = await this.uploadsRepository.findOne({
      where: { id: uploadId },
      relations: ['commitment'],
    });

    if (!upload) {
      this.logger.error(`Upload not found: ${uploadId}`);
      return;
    }

    try {
      // 1. Load Image
      // In a real app with S3, we'd fetch the buffer. Here it's local file.
      // Assuming upload.imageUrl is relative path like '/uploads/file.jpg'
      const filePath = path.join(process.cwd(), upload.imageUrl.replace(/^\//, '')); 
      
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found at ${filePath}`);
      }

      const imageBuffer = await fs.promises.readFile(filePath);

      // 2. Pre-process Image (Grayscale, Resize for better OCR)
      const processedImage = await sharp(imageBuffer)
        .grayscale()
        .normalize()
        .toBuffer();

      // 3. Perform OCR
      const { data: { text } } = await Tesseract.recognize(processedImage, 'eng');
      this.logger.debug(`OCR Text for ${upload.id}: ${text.substring(0, 100)}...`);

      // 4. Extract Data
      const detectedViews = this.extractViewCount(text);
      const detectedTime = this.extractTimestamp(text, upload.createdAt);

      upload.detectedViews = detectedViews || 0;
      upload.detectedTimestamp = detectedTime;

      // 5. Validate
      let status = VerificationStatus.REJECTED;

      if (detectedViews && detectedViews >= upload.commitment.committedViews) {
         // Check time window (simplified: must be before deadline)
         // In real world, we'd check if "detectedTime" is close to "now" relative to upload time
         // For MVP, we mainly check view count and if a time was found at all.
         if (detectedTime && detectedTime <= upload.commitment.deadlineTimestamp) {
            status = VerificationStatus.APPROVED;
         } else if (!detectedTime) {
             // If time not found, maybe manual review? sticking to REJECT for strictness
             status = VerificationStatus.REJECTED; 
         }
      }

      // 6. Update Status
      upload.verificationStatus = status;
      await this.uploadsRepository.save(upload);

      this.logger.log(`Verification completed for ${upload.id}: ${status}`);

    } catch (error) {
      this.logger.error(`Verification failed for ${uploadId}`, error.stack);
      // Optionally set to PENDING for manual review on error
    }
  }

  private extractViewCount(text: string): number | null {
    // Regex for "123 views", "seen by 123", icon + digits
    // Simplistic regex: Look for number followed by 'view' or standing alone in typical position
    const visualRegex = /(\d+)\s*views?/i;
    const match = text.match(visualRegex);
    if (match) {
      return parseInt(match[1], 10);
    }
    return null;
  }

  private extractTimestamp(text: string, referenceDate: Date): Date | null {
    // Detect "Just now", "1 minute ago", "Today, 12:30 PM"
    // This is complex. For MVP, we look for "Just now" or specific time.
    if (/just now/i.test(text) || /now/i.test(text)) {
        return referenceDate; 
    }
    // TODO: Add more sophisticated time parsing
    return null;
  }
}
