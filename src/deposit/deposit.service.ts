import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { UserService } from '@user/user.service';

import { DepositEntity } from './deposit.entity';
import { CreateDepositDto } from './dto';
import { AlreadyConfirmedException, NotFoundException } from './exceptions';

@Injectable()
export class DepositService {
  constructor(
    @InjectRepository(DepositEntity)
    private readonly depositRepository: Repository<DepositEntity>,
    private readonly userService: UserService,
  ) {}

  /**
   * Creates a new deposit record for a user
   * @param createDepositDto - Data transfer object containing deposit information
   * @returns Promise resolving to the created deposit entity
   */
  async createDeposit(createDepositDto: CreateDepositDto): Promise<DepositEntity> {
    const { userId, amount, method, details } = createDepositDto;

    const deposit = this.depositRepository.create({
      userId,
      amount,
      method,
      details,
    });

    return await this.depositRepository.save(deposit, { reload: false });
  }

  /**
   * Retrieves a deposit by its ID
   * @param id - Unique identifier of the deposit
   * @returns Promise resolving to the deposit entity
   * @throws {NotFoundException} When no deposit is found with the specified ID
   */
  async getDepositById(id: number): Promise<DepositEntity> {
    const deposit = await this.depositRepository.findOne({
      where: { id },
    });

    if (!deposit) {
      throw new NotFoundException();
    }

    return deposit;
  }

  /**
   * Confirms a deposit and adds the amount to user's balance
   * @param depositId - ID of the deposit to confirm
   * @returns Promise resolving to the updated deposit entity
   * @throws {NotFoundException} When no deposit is found with the specified ID
   * @throws {AlreadyConfirmedException} When the deposit has already been confirmed
   */
  async confirmDeposit(depositId: number): Promise<DepositEntity> {
    const deposit = await this.getDepositById(depositId);

    if (deposit.isConfirmed) {
      throw new AlreadyConfirmedException();
    }

    const confirmedAt = new Date();

    await this.depositRepository.update(depositId, {
      isConfirmed: true,
      confirmedAt,
    });

    await this.userService.updateBalance({ chatId: deposit.userId, amount: deposit.amount });

    return { ...deposit, isConfirmed: true, confirmedAt };
  }
}
