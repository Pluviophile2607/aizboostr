import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, EntityManager } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { Transaction, TransactionType, TransactionRefType } from './entities/transaction.entity';

@Injectable()
export class WalletsService {
  constructor(
    @InjectRepository(Wallet)
    private walletsRepository: Repository<Wallet>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private dataSource: DataSource,
  ) {}

  async createWallet(userId: string): Promise<Wallet> {
    const wallet = this.walletsRepository.create({ userId });
    return this.walletsRepository.save(wallet);
  }

  async getBalance(userId: string): Promise<Wallet> {
    const wallet = await this.walletsRepository.findOne({ where: { userId } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    return wallet;
  }

  // TRANSACTIONAL LEDGER
  async processTransaction(
    userId: string,
    amount: number,
    type: TransactionType,
    refType: TransactionRefType,
    refId: string,
    description?: string,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Lock Wallet
      const wallet = await queryRunner.manager.findOne(Wallet, {
        where: { userId },
        lock: { mode: 'pessimistic_write' }, // Lock row
      });

      if (!wallet) throw new NotFoundException('Wallet not found for transaction');

      // 2. Adjust Balance
      // Note: amount should be positive magnitude. Type determines + or -
      // But for flexibility, let's say caller sends signed amount OR we handle logic here.
      // Logic:
      // DEPOSIT, JOB_PAYOUT, REFUND -> Credit (+)
      // WITHDRAWAL, JOB_FEE -> Debit (-)
      
      let signedAmount = amount;
      if ([TransactionType.WITHDRAWAL, TransactionType.JOB_FEE].includes(type)) {
        signedAmount = -Math.abs(amount); // Ensure negative
      } else {
        signedAmount = Math.abs(amount); // Ensure positive
      }

      // Check overdraft if debit
      if (signedAmount < 0 && (Number(wallet.balance) + signedAmount < 0)) {
         throw new BadRequestException('Insufficient funds');
      }

      wallet.balance = Number(wallet.balance) + signedAmount;
      await queryRunner.manager.save(wallet);

      // 3. Create Ledger Entry
      const tx = new Transaction();
      tx.wallet = wallet;
      tx.amount = signedAmount;
      tx.type = type;
      tx.referenceType = refType;
      tx.referenceId = refId;
      tx.description = description;

      await queryRunner.manager.save(tx);
      await queryRunner.commitTransaction();

      return wallet;

    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
