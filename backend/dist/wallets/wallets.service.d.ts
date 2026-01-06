import { DataSource, Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { Transaction, TransactionType, TransactionRefType } from './entities/transaction.entity';
export declare class WalletsService {
    private walletsRepository;
    private transactionsRepository;
    private dataSource;
    constructor(walletsRepository: Repository<Wallet>, transactionsRepository: Repository<Transaction>, dataSource: DataSource);
    createWallet(userId: string): Promise<Wallet>;
    getBalance(userId: string): Promise<Wallet>;
    processTransaction(userId: string, amount: number, type: TransactionType, refType: TransactionRefType, refId: string, description?: string): Promise<Wallet>;
}
