import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity()
export class UserEntity {
  @PrimaryColumn({ type: 'bigint' })
  chatId: number;

  @Column({ unique: true })
  username: string;

  @Column({ default: 0 })
  balance: number;

  @Column({ default: false })
  isAdmin: boolean;

  @Column({ nullable: true })
  referredById: number;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'referredById' })
  referredBy?: UserEntity;

  @CreateDateColumn()
  createdDate: Date;
}
