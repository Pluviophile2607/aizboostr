import { User } from '../../users/entities/user.entity';
export declare class Wallet {
    id: string;
    userId: string;
    user: User;
    balance: number;
    currency: string;
    createdAt: Date;
    updatedAt: Date;
}
