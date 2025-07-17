import { BadRequestException } from '@nestjs/common';

export class UnknownPaymentMethodException extends BadRequestException {
  constructor(method: string) {
    super(`Unknown payment method: ${method}`);
  }
}
