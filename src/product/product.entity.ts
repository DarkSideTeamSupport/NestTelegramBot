import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class CategoryEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => SubcategoryEntity, (sub) => sub.category)
  subcategories: SubcategoryEntity[];

  @CreateDateColumn()
  createdAt: Date;
}

@Entity()
export class SubcategoryEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  categoryId: number;

  @ManyToOne(() => CategoryEntity, (cat) => cat.subcategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'categoryId' })
  category: CategoryEntity;

  @OneToMany(() => ProductEntity, (product) => product.subcategory)
  products: ProductEntity[];

  @CreateDateColumn()
  createdAt: Date;
}

@Entity()
export class ProductEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  price: number;

  @Column()
  subcategoryId: number;

  @ManyToOne(() => SubcategoryEntity, (sub) => sub.products, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'subcategoryId' })
  subcategory: SubcategoryEntity;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity()
export class ProductItemEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  content: string;

  @Column({ default: false })
  isSold: boolean;

  @Column()
  productId: number;

  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: ProductEntity;

  @Column({ nullable: true })
  soldAt?: Date;

  @CreateDateColumn()
  createdAt: Date;
}
