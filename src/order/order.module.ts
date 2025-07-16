import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserModule } from '@user/user.module';

import { ProductModule } from '@product/product.module';

import { OrderEntity } from './order.entity';
import { OrderService } from './order.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity]), UserModule, ProductModule],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
