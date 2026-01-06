import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): any;
    getAdminData(): {
        message: string;
    };
    getBusinessData(): {
        message: string;
    };
}
