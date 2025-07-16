import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { UserEntity } from '@user/user.entity';

import { ProductEntity } from '@product/product.entity';

@Entity()
export class OrderEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column()
  productName: string;

  @Column()
  productContent: string;

  @Column()
  productPrice: number;

  @Column()
  quantity: number;

  @Column()
  total: number;

  @Column({ nullable: true })
  productId?: number;

  @ManyToOne(() => ProductEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'productId' })
  product?: ProductEntity;

  @CreateDateColumn()
  createdAt: Date;
}
