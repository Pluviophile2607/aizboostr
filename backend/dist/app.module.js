"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const campaigns_module_1 = require("./campaigns/campaigns.module");
const uploads_module_1 = require("./uploads/uploads.module");
const verification_module_1 = require("./verification/verification.module");
const wallets_module_1 = require("./wallets/wallets.module");
const user_entity_1 = require("./users/entities/user.entity");
const campaign_entity_1 = require("./campaigns/entities/campaign.entity");
const view_commitment_entity_1 = require("./campaigns/entities/view-commitment.entity");
const upload_entity_1 = require("./uploads/entities/upload.entity");
const wallet_entity_1 = require("./wallets/entities/wallet.entity");
const transaction_entity_1 = require("./wallets/entities/transaction.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => ({
                    type: 'postgres',
                    host: configService.get('DB_HOST', 'localhost'),
                    port: configService.get('DB_PORT', 5432),
                    username: configService.get('DB_USERNAME', 'postgres'),
                    password: configService.get('DB_PASSWORD', 'password'),
                    database: configService.get('DB_NAME', 'whatsapp_marketplace'),
                    entities: [user_entity_1.User, campaign_entity_1.Campaign, view_commitment_entity_1.ViewCommitment, upload_entity_1.Upload, wallet_entity_1.Wallet, transaction_entity_1.Transaction],
                    synchronize: configService.get('NODE_ENV') !== 'production',
                }),
                inject: [config_1.ConfigService],
            }),
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: 60000,
                    limit: 10,
                }]),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            campaigns_module_1.CampaignsModule,
            uploads_module_1.UploadsModule,
            verification_module_1.VerificationModule,
            wallets_module_1.WalletsModule,
        ],
        controllers: [],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map