import { HttpException, HttpStatus } from '@nestjs/common';

export class NotFoundException extends HttpException {
  constructor() {
    super('Deposit not found', HttpStatus.NOT_FOUND);
  }
}

export class AlreadyConfirmedException extends HttpException {
  constructor() {
    super('Deposit already confirmed', HttpStatus.BAD_REQUEST);
  }
}

export class NotPaidException extends HttpException {
  constructor() {
    super('Deposit not paid', HttpStatus.BAD_REQUEST);
  }
}
