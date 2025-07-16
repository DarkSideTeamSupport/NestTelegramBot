import { DepositMethod } from '../deposit.entity';

export interface CreateDepositDto {
  userId: number;
  amount: number;
  method: DepositMethod;
  details?: string;
}
