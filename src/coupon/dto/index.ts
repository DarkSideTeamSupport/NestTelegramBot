export interface CreateCouponDto {
  code: string;
  amount: number;
  maxUses?: number;
  reusable?: boolean;
}

export interface ActivateCouponDto {
  code: string;
  userId: number;
}
