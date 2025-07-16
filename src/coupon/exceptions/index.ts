import { HttpException, HttpStatus } from '@nestjs/common';

export class CouponNotFoundException extends HttpException {
  constructor() {
    super('Coupon not found', HttpStatus.NOT_FOUND);
  }
}

export class CouponAlreadyExistsException extends HttpException {
  constructor() {
    super('Coupon with this code already exists', HttpStatus.CONFLICT);
  }
}

export class CouponAlreadyUsedException extends HttpException {
  constructor() {
    super('This coupon has already been used', HttpStatus.BAD_REQUEST);
  }
}

export class CouponLimitExceededException extends HttpException {
  constructor() {
    super('Coupon usage limit exceeded', HttpStatus.BAD_REQUEST);
  }
}
