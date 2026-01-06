export declare class StorageService {
    private readonly uploadDir;
    constructor();
    upload(file: Express.Multer.File): Promise<string>;
}
