import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { CreateUserDto, UpdateBalanceDto, UserStatsDto } from './dto';
import { InsufficientBalanceException, UserNotFoundException } from './exceptions';
import { UserEntity } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  /**
   * Finds a user by their chat ID
   * @param chatId - Telegram chat ID of the user
   * @returns Promise resolving to user entity or null if not found
   */
  async findByChatId(chatId: number): Promise<UserEntity | null> {
    return this.userRepository.findOne({
      where: { chatId },
    });
  }

  /**
   * Creates a new user or returns existing user if already exists
   * @param createUserDto - Data transfer object containing user information
   * @returns Promise resolving to the user entity (existing or newly created)
   */
  async createUser(createUserDto: CreateUserDto): Promise<UserEntity> {
    const { chatId, username, referredById } = createUserDto;
    const existingUser = await this.findByChatId(chatId);

    if (existingUser) {
      return existingUser;
    }

    const user = this.userRepository.create({
      chatId,
      username,
      referredById,
    });

    await this.userRepository.insert(user);
    return user;
  }

  /**
   * Adds amount to user's balance
   * @param updateBalanceDto - Data transfer object containing balance update information
   * @returns Promise resolving to the updated user entity
   * @throws {UserNotFoundException} When user with specified chat ID does not exist
   */
  async updateBalance(updateBalanceDto: UpdateBalanceDto): Promise<UserEntity> {
    const { chatId, amount } = updateBalanceDto;
    const result = await this.userRepository.increment({ chatId }, 'balance', amount);

    if (result.affected === 0) {
      throw new UserNotFoundException();
    }

    const user = await this.findByChatId(chatId);
    return user!;
  }

  /**
   * Subtracts amount from user's balance if sufficient funds are available
   * @param updateBalanceDto - Data transfer object containing balance update information
   * @returns Promise resolving to the updated user entity
   * @throws {UserNotFoundException} When user with specified chat ID does not exist
   * @throws {InsufficientBalanceException} When user doesn't have enough balance
   */
  async withdrawBalance(updateBalanceDto: UpdateBalanceDto): Promise<UserEntity> {
    const { chatId, amount } = updateBalanceDto;

    const result = await this.userRepository
      .createQueryBuilder()
      .update(UserEntity)
      .set({ balance: () => `balance - ${amount}` })
      .where('chatId = :chatId', { chatId })
      .andWhere('balance >= :amount', { amount })
      .execute();

    if (result.affected === 0) {
      const user = await this.findByChatId(chatId);

      if (!user) {
        throw new UserNotFoundException();
      } else {
        throw new InsufficientBalanceException();
      }
    }

    const user = await this.findByChatId(chatId);
    return user!;
  }

  /**
   * Retrieves all users referred by a specific user
   * @param chatId - Telegram chat ID of the referrer
   * @returns Promise resolving to array of referred users
   */
  async getReferrals(chatId: number): Promise<UserEntity[]> {
    return this.userRepository.find({
      where: { referredById: chatId },
    });
  }

  /**
   * Grants admin privileges to a user
   * @param chatId - Telegram chat ID of the user to make admin
   * @returns Promise resolving to the updated user entity
   * @throws {UserNotFoundException} When user with specified chat ID does not exist
   */
  async makeAdmin(chatId: number): Promise<UserEntity> {
    const result = await this.userRepository.update({ chatId }, { isAdmin: true });

    if (result.affected === 0) {
      throw new UserNotFoundException();
    }

    const user = await this.findByChatId(chatId);
    return user!;
  }

  /**
   * Retrieves user statistics including balance, registration date, and referral count
   * @param chatId - Telegram chat ID of the user
   * @returns Promise resolving to user statistics
   * @throws {UserNotFoundException} When user with specified chat ID does not exist
   */
  async getUserStats(chatId: number): Promise<UserStatsDto> {
    const user = await this.findByChatId(chatId);
    if (!user) {
      throw new UserNotFoundException();
    }

    const referralsCount = await this.userRepository.count({
      where: { referredById: chatId },
    });

    return {
      balance: user.balance,
      registrationDate: user.createdDate,
      referralsCount,
      chatId: user.chatId,
    };
  }
}
