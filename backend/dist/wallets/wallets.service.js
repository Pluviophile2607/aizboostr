"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallet_entity_1 = require("./entities/wallet.entity");
const transaction_entity_1 = require("./entities/transaction.entity");
let WalletsService = class WalletsService {
    constructor(walletsRepository, transactionsRepository, dataSource) {
        this.walletsRepository = walletsRepository;
        this.transactionsRepository = transactionsRepository;
        this.dataSource = dataSource;
    }
    async createWallet(userId) {
        const wallet = this.walletsRepository.create({ userId });
        return this.walletsRepository.save(wallet);
    }
    async getBalance(userId) {
        const wallet = await this.walletsRepository.findOne({ where: { userId } });
        if (!wallet)
            throw new common_1.NotFoundException('Wallet not found');
        return wallet;
    }
    async processTransaction(userId, amount, type, refType, refId, description) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const wallet = await queryRunner.manager.findOne(wallet_entity_1.Wallet, {
                where: { userId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!wallet)
                throw new common_1.NotFoundException('Wallet not found for transaction');
            let signedAmount = amount;
            if ([transaction_entity_1.TransactionType.WITHDRAWAL, transaction_entity_1.TransactionType.JOB_FEE].includes(type)) {
                signedAmount = -Math.abs(amount);
            }
            else {
                signedAmount = Math.abs(amount);
            }
            if (signedAmount < 0 && (Number(wallet.balance) + signedAmount < 0)) {
                throw new common_1.BadRequestException('Insufficient funds');
            }
            wallet.balance = Number(wallet.balance) + signedAmount;
            await queryRunner.manager.save(wallet);
            const tx = new transaction_entity_1.Transaction();
            tx.wallet = wallet;
            tx.amount = signedAmount;
            tx.type = type;
            tx.referenceType = refType;
            tx.referenceId = refId;
            tx.description = description;
            await queryRunner.manager.save(tx);
            await queryRunner.commitTransaction();
            return wallet;
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.WalletsService = WalletsService;
exports.WalletsService = WalletsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], WalletsService);
//# sourceMappingURL=wallets.service.js.map