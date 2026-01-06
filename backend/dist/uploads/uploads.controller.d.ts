import { UploadsService } from './uploads.service';
export declare class UploadsController {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    uploadFile(file: Express.Multer.File, commitmentId: string, req: any): Promise<import("./entities/upload.entity").Upload>;
}
