import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserModule } from '@user/user.module';

import { CouponEntity, CouponUsageEntity } from './coupon.entity';
import { CouponService } from './coupon.service';

@Module({
  imports: [TypeOrmModule.forFeature([CouponEntity, CouponUsageEntity]), UserModule],
  providers: [CouponService],
  exports: [CouponService],
})
export class CouponModule {}
