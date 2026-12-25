export type OrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type OrderEventType =
  | 'ORDER_CREATED'
  | 'ORDER_STATUS_UPDATED'
  | 'ORDER_CANCELLED';

export interface OrderResponse {
  id: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  customerName: string;
  customerEmail: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface NotificationResponse {
  eventId: string;
  eventType: OrderEventType;
  orderId: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  quantity: number;
  totalAmount: number;
  previousStatus: OrderStatus | null;
  currentStatus: OrderStatus;
  message: string;
  topic: string;
  partition: number;
  offset: number;
  receivedAt: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  validationErrors?: Record<string, string>;
}
