export interface CreateCouponDto {
  code: string;
  amount: number;
  maxUses?: number;
}

export interface ActivateCouponDto {
  code: string;
  userId: number;
}
