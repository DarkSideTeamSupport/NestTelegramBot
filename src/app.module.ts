import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DataSource } from 'typeorm';
import { addTransactionalDataSource } from 'typeorm-transactional';

import { UserModule } from '@user/user.module';

import { ProductModule } from '@product/product.module';

import { OrderModule } from '@order/order.module';

import { CouponModule } from '@coupon/coupon.module';

import { DepositModule } from '@deposit/deposit.module';

import { BotModule } from '@bot/bot.module';

import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        synchronize: true,
        autoLoadEntities: true,
        parseInt8: true,

        host: config.get('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
      }),
      dataSourceFactory(options) {
        return new Promise((resolve, reject) => {
          if (!options) {
            return reject(new Error('Invalid options passed'));
          }

          const dataSource = addTransactionalDataSource(new DataSource(options));
          resolve(dataSource);
        });
      },
    }),
    UserModule,
    ProductModule,
    OrderModule,
    CouponModule,
    DepositModule,
    PaymentModule,
    BotModule,
  ],
})
export class AppModule {}
