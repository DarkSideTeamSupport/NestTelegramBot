import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';

import { UserService } from '@user/user.service';

import { ProductService } from '@product/product.service';

import { CreateOrderDto, OrderStatsDto, OrdersWithPagination } from './dto';
import { OrderEntity } from './order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    private readonly userService: UserService,
    private readonly productService: ProductService,
  ) {}

  /**
   * Creates a new order for a user and processes the purchase
   * @param createOrderDto - Data transfer object containing order information
   * @returns Promise resolving to the created order entity
   * @throws {ProductNotFoundException} When the specified product does not exist
   * @throws {InsufficientStockException} When there are not enough items in stock
   * @throws {UserNotFoundException} When the user does not exist
   * @throws {InsufficientBalanceException} When the user doesn't have enough balance
   */
  @Transactional()
  async createOrder(createOrderDto: CreateOrderDto): Promise<OrderEntity> {
    const { userId, productId, quantity } = createOrderDto;

    const product = await this.productService.getProductById(productId);
    const total = product.price * quantity;

    const purchasedItems = await this.productService.purchaseItems({ productId, quantity });
    await this.userService.withdrawBalance({ chatId: userId, amount: total });

    const order = this.orderRepository.create({
      userId,
      productId,
      productName: product.name,
      productContent: purchasedItems.map((item) => item.content).join('\n'),
      productPrice: product.price,
      quantity,
      total,
    });

    return await this.orderRepository.save(order, { reload: false });
  }

  /**
   * Retrieves paginated orders for a specific user
   * @param userId - ID of the user whose orders to retrieve
   * @param page - Page number for pagination (default: 1)
   * @param limit - Number of orders per page (default: 10)
   * @returns Promise resolving to paginated orders with metadata
   */
  async getUserOrders(
    userId: number,
    page: number = 1,
    limit: number = 10,
  ): Promise<OrdersWithPagination> {
    const skip = (page - 1) * limit;

    const [orders, total] = await this.orderRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      orders,
      total,
      page,
      totalPages,
    };
  }

  /**
   * Calculates and retrieves order statistics for a user
   * @param userId - ID of the user whose stats to calculate
   * @returns Promise resolving to order statistics including total orders and total spent
   */
  async getUserOrderStats(userId: number): Promise<OrderStatsDto> {
    const totalOrders = await this.orderRepository.count({
      where: { userId },
    });

    const totalSpent = (await this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.total)', 'sum')
      .where('order.userId = :userId', { userId })
      .getRawOne()) as { sum: string | null };

    return {
      totalOrders,
      totalSpent: parseFloat(totalSpent?.sum || '0'),
    };
  }
}
