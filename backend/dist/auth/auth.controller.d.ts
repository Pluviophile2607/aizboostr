import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        access_token: string;
    }>;
    register(registerDto: RegisterDto): Promise<{
        id: string;
        email: string;
        role: import("../users/entities/user.entity").UserRole;
        fullName: string;
        phoneNumber: string;
        trustScore: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getProfile(req: any): any;
}
