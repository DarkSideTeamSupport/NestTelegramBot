import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';

import { UserService } from '@user/user.service';

import { PaymentService } from '@payment/payment.service';

import { DepositEntity } from './deposit.entity';
import { CreateDepositDto, CreatedDepositDto } from './dto';
import { AlreadyConfirmedException, NotFoundException, NotPaidException } from './exceptions';

@Injectable()
export class DepositService {
  constructor(
    @InjectRepository(DepositEntity)
    private readonly depositRepository: Repository<DepositEntity>,
    private readonly userService: UserService,
    private readonly paymentService: PaymentService,
  ) {}

  /**
   * Creates a new deposit record for a user
   * @param createDepositDto - Data transfer object containing deposit information
   * @returns Promise resolving to the created deposit entity
   */
  async createDeposit(createDepositDto: CreateDepositDto): Promise<CreatedDepositDto> {
    const { userId, amount, method } = createDepositDto;

    const deposit = this.depositRepository.create({
      userId,
      amount,
      method,
    });

    const newDeposit = await this.depositRepository.save(deposit);
    const paymentDetails = await this.paymentService.createPayment({
      amount,
      method,
      depositId: newDeposit.id,
    });

    newDeposit.details = paymentDetails.paymentId;
    await this.depositRepository.save(newDeposit);

    return {
      ...newDeposit,
      paymentUrl: paymentDetails.paymentUrl,
    };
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
   * @throws {NotPaidException} When the deposit is not paid
   */
  @Transactional()
  async confirmDeposit(depositId: number): Promise<DepositEntity> {
    const deposit = await this.getDepositById(depositId);

    if (deposit.isConfirmed) {
      throw new AlreadyConfirmedException();
    }

    const isPaid = await this.paymentService.checkPayment({
      depositId,
      paymentId: deposit.details,
      method: deposit.method,
    });

    if (!isPaid) {
      throw new NotPaidException();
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
