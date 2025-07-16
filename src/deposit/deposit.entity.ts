import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { UserEntity } from '@user/user.entity';

export enum DepositMethod {
  LOLZ = 'lolz',
  COUPON = 'coupon',
  CRYPTOBOT = 'cryptobot',
}

@Entity()
export class DepositEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column()
  amount: number;

  @Column({
    type: 'enum',
    enum: DepositMethod,
  })
  method: DepositMethod;

  @Column({ nullable: true })
  details?: string;

  @Column({ default: false })
  isConfirmed: boolean;

  @Column({ nullable: true })
  confirmedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;
}
