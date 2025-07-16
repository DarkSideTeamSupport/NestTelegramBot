import { HttpException, HttpStatus } from '@nestjs/common';

export class ProductNotFoundException extends HttpException {
  constructor(message?: string) {
    super(message || 'Product not found', HttpStatus.NOT_FOUND);
  }
}

export class CategoryNotFoundException extends HttpException {
  constructor() {
    super('Category not found', HttpStatus.NOT_FOUND);
  }
}

export class SubcategoryNotFoundException extends HttpException {
  constructor() {
    super('Subcategory not found', HttpStatus.NOT_FOUND);
  }
}

export class InsufficientStockException extends HttpException {
  constructor(available: number) {
    super(`Insufficient stock. Available: ${available}`, HttpStatus.BAD_REQUEST);
  }
}
