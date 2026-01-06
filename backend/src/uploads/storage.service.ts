import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class StorageService {
  private readonly uploadDir = 'uploads';

  constructor() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir);
    }
  }

  async upload(file: Express.Multer.File): Promise<string> {
    const filename = `${crypto.randomUUID()}${path.extname(file.originalname)}`;
    const filePath = path.join(this.uploadDir, filename);

    await fs.promises.writeFile(filePath, file.buffer);
    
    // In production, this would upload to S3 and return a public URL
    // For now, return a relative path or mock URL
    return `/uploads/${filename}`;
  }
}
