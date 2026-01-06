import { Controller, Get, Post, Body, UseGuards, Request, Param } from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { TransactionType, TransactionRefType } from './entities/transaction.entity';

@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('balance')
  getBalance(@Request() req) {
    return this.walletsService.getBalance(req.user.userId);
  }

  // Admin Override / Manual Credit
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('admin/credit')
  async manualCredit(@Body() body: { userId: string; amount: number; description: string }) {
    // Basic manual deposit for now
    return this.walletsService.processTransaction(
        body.userId,
        body.amount,
        TransactionType.DEPOSIT, 
        TransactionRefType.MANUAL,
        'ADMIN_OVERRIDE',
        body.description
    );
  }
}
