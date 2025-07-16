import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { UserService } from '@user/user.service';

import { CouponEntity, CouponUsageEntity } from './coupon.entity';
import { ActivateCouponDto, CreateCouponDto } from './dto';
import {
  CouponAlreadyExistsException,
  CouponAlreadyUsedException,
  CouponLimitExceededException,
  CouponNotFoundException,
} from './exceptions';

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(CouponEntity)
    private readonly couponRepository: Repository<CouponEntity>,
    @InjectRepository(CouponUsageEntity)
    private readonly couponUsageRepository: Repository<CouponUsageEntity>,
    private readonly userService: UserService,
  ) {}

  /**
   * Creates a new coupon with specified code, amount, and usage limits
   * @param createCouponDto - Data transfer object containing coupon creation parameters
   * @returns Promise resolving to the created coupon entity
   * @throws {CouponAlreadyExistsException} When a coupon with the same code already exists
   */
  async createCoupon(createCouponDto: CreateCouponDto): Promise<CouponEntity> {
    const { code, amount, maxUses = 1 } = createCouponDto;

    const existingCoupon = await this.couponRepository.findOne({
      where: { code },
    });

    if (existingCoupon) {
      throw new CouponAlreadyExistsException();
    }

    const coupon = this.couponRepository.create({
      code,
      amount,
      maxUses,
    });

    return await this.couponRepository.save(coupon, { reload: false });
  }

  /**
   * Retrieves a coupon by its code
   * @param code - The code of the coupon to retrieve
   * @returns Promise resolving to the coupon entity or null if not found
   */
  async findCouponByCode(code: string): Promise<CouponEntity | null> {
    const coupon = await this.couponRepository.findOne({
      where: { code },
    });

    return coupon;
  }

  /**
   * Activates a coupon for a specific user and adds amount to their balance
   * @param activateCouponDto - Data transfer object containing activation parameters
   * @returns Promise resolving to the coupon amount that was added to user's balance
   * @throws {CouponNotFoundException} When coupon with specified code does not exist
   * @throws {CouponAlreadyUsedException} When user has already used a coupon
   * @throws {CouponLimitExceededException} When coupon has reached maximum usage limit
   */
  async activateCoupon(activateCouponDto: ActivateCouponDto): Promise<number> {
    const { code, userId } = activateCouponDto;
    const coupon = await this.couponRepository.findOne({
      where: { code },
      relations: ['usages'],
    });

    if (!coupon) {
      throw new CouponNotFoundException();
    }

    const userUsages = coupon.usages.filter((usage) => usage.userId === userId);
    if (userUsages.length > 0) {
      throw new CouponAlreadyUsedException();
    }

    if (coupon.usages.length >= coupon.maxUses) {
      throw new CouponLimitExceededException();
    }

    const usage = {
      coupon: { id: coupon.id },
      userId,
      userAt: new Date(),
    };

    await this.couponUsageRepository.insert(usage);
    await this.userService.updateBalance({ chatId: userId, amount: coupon.amount });

    return coupon.amount;
  }
}
