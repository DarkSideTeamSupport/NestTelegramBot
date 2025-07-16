import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CategoryEntity,
  ProductEntity,
  ProductItemEntity,
  SubcategoryEntity,
} from './product.entity';
import { ProductService } from './product.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryEntity, SubcategoryEntity, ProductEntity, ProductItemEntity]),
  ],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
