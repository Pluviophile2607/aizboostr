import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VerificationService } from './verification.service';
import { Upload } from '../uploads/entities/upload.entity';
import { ViewCommitment } from '../campaigns/entities/view-commitment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Upload, ViewCommitment])],
  providers: [VerificationService],
  exports: [VerificationService],
})
export class VerificationModule {}
