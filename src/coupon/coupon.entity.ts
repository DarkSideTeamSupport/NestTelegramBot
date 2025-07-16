import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { UserEntity } from '@user/user.entity';

@Entity()
export class CouponEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  amount: number;

  @Column({ default: 1 })
  maxUses: number;

  @Column({ default: true })
  reusable: boolean;

  @OneToMany(() => CouponUsageEntity, (usage) => usage.coupon)
  usages: CouponUsageEntity[];
}

@Entity()
export class CouponUsageEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => CouponEntity, (coupon) => coupon.usages)
  coupon: CouponEntity;

  @Column()
  userId: number;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ nullable: true })
  userAt?: Date;

  @CreateDateColumn()
  createdAt: Date;
}
