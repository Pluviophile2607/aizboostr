import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { UploadsModule } from './uploads/uploads.module';
import { VerificationModule } from './verification/verification.module';
import { WalletsModule } from './wallets/wallets.module';
import { User } from './users/entities/user.entity';
import { Campaign } from './campaigns/entities/campaign.entity';
import { ViewCommitment } from './campaigns/entities/view-commitment.entity';
import { Upload } from './uploads/entities/upload.entity';
import { Wallet } from './wallets/entities/wallet.entity';
import { Transaction } from './wallets/entities/transaction.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'password', // Default, should be env
      database: 'whatsapp_marketplace',
      entities: [User, Campaign, ViewCommitment, Upload, Wallet, Transaction],
      synchronize: true, // Auto-schema sync for dev
    }),
    AuthModule,
    UsersModule,
    CampaignsModule,
    UploadsModule,
    VerificationModule,
    WalletsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
