import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserModule } from '@user/user.module';

import { PaymentModule } from '@payment/payment.module';

import { DepositEntity } from './deposit.entity';
import { DepositService } from './deposit.service';

@Module({
  imports: [TypeOrmModule.forFeature([DepositEntity]), UserModule, PaymentModule],
  providers: [DepositService],
  exports: [DepositService],
})
export class DepositModule {}
