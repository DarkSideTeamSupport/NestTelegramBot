export interface CreateOrderDto {
  userId: number;
  productId: number;
  quantity: number;
}

interface PaginiationOrder {
  id: number;
  productName: string;
  total: number;
}

export interface OrdersWithPagination {
  orders: PaginiationOrder[];
  page: number;
  hasMore: boolean;
}

export interface OrderStatsDto {
  totalOrders: number;
  totalSpent: number;
}
