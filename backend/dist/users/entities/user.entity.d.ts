export declare enum UserRole {
    BUSINESS = "business",
    AGENT = "agent",
    ADMIN = "admin"
}
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    fullName: string;
    phoneNumber: string;
    trustScore: number;
    createdAt: Date;
    updatedAt: Date;
}
