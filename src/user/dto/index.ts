export interface CreateUserDto {
  chatId: number;
  username: string;
  referredById?: number;
}

export interface UpdateBalanceDto {
  chatId: number;
  amount: number;
}

export interface UserStatsDto {
  balance: number;
  registrationDate: Date;
  referralsCount: number;
  chatId: number;
}
