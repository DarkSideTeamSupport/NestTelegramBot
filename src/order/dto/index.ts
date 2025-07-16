export interface CreateOrderDto {
  userId: number;
  productId: number;
  quantity: number;
}

export interface OrdersWithPagination {
  orders: any[];
  total: number;
  page: number;
  totalPages: number;
}

export interface OrderStatsDto {
  totalOrders: number;
  totalSpent: number;
}

export interface OrdersByDateRangeDto {
  userId: number;
  startDate: Date;
  endDate: Date;
}
