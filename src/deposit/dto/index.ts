import { DepositMethod } from '../deposit.entity';

export interface CreateDepositDto {
  userId: number;
  amount: number;
  method: DepositMethod;
}

export interface CreatedDepositDto {
  id: number;
  amount: number;
  method: DepositMethod;
  details: string;
  paymentUrl: string;
}
