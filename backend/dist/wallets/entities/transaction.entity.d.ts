import { Wallet } from './wallet.entity';
export declare enum TransactionType {
    DEPOSIT = "deposit",
    WITHDRAWAL = "withdrawal",
    JOB_PAYOUT = "job_payout",
    JOB_FEE = "job_fee",
    REFUND = "refund"
}
export declare enum TransactionRefType {
    CAMPAIGN = "campaign",
    COMMITMENT = "commitment",
    MANUAL = "manual"
}
export declare class Transaction {
    id: string;
    walletId: string;
    wallet: Wallet;
    amount: number;
    type: TransactionType;
    referenceType: TransactionRefType;
    referenceId: string;
    description: string;
    createdAt: Date;
}
