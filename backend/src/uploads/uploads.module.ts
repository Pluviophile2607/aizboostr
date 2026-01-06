import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadsService } from './uploads.service';
import { UploadsController } from './uploads.controller';
import { StorageService } from './storage.service';

import { Upload } from './entities/upload.entity';
import { VerificationModule } from '../verification/verification.module';

@Module({
  imports: [TypeOrmModule.forFeature([Upload]), VerificationModule],
  controllers: [UploadsController],
  providers: [UploadsService, StorageService],
})
export class UploadsModule {}
