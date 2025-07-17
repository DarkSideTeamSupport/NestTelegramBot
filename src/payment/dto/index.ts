import { DepositMethod } from '@deposit/deposit.entity';

export interface CreatePaymentDto {
  amount: number;
  depositId: number;
  method: DepositMethod;
}

export interface CheckPaymentDto {
  depositId: number;
  paymentId: string;
  method: DepositMethod;
}

export interface PaymentDto {
  paymentId: string;
  paymentUrl: string;
}
