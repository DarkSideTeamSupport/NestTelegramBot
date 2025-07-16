import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { TelegrafModule } from 'nestjs-telegraf';

import { UserModule } from '@user/user.module';
import { UserService } from '@user/user.service';

import { ProductModule } from '@product/product.module';

import { OrderModule } from '@order/order.module';

import { CouponModule } from '@coupon/coupon.module';

import { DepositModule } from '@deposit/deposit.module';

import * as middlewares from './common/middleware';
import updates from './updates';

@Module({
  imports: [
    HttpModule,
    TelegrafModule.forRootAsync({
      imports: [ConfigModule, UserModule],
      inject: [ConfigService, UserService],
      useFactory: (config: ConfigService, userService: UserService) => ({
        token: config.get('BOT_TOKEN')!,
        middlewares: [
          middlewares.privateOnlyMiddleware,
          middlewares.sessionMiddleware,
          middlewares.createUserMiddleware(userService),
        ],
      }),
    }),
    UserModule,
    ProductModule,
    OrderModule,
    CouponModule,
    DepositModule,
  ],
  providers: updates,
})
export class BotModule {}
