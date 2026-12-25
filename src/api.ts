import type {
  ApiErrorResponse,
  CreateOrderRequest,
  NotificationResponse,
  OrderResponse,
  OrderStatus,
} from './types';

export class ApiError extends Error {
  status: number;
  validationErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    validationErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let validationErrors: Record<string, string> | undefined;

    try {
      const data = (await response.json()) as ApiErrorResponse;
      message = data.message || message;
      validationErrors = data.validationErrors;
    } catch {
      // Backend may be unreachable or returned non-JSON proxy error
    }

    throw new ApiError(message, response.status, validationErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function fetchOrders(status?: OrderStatus): Promise<OrderResponse[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const response = await fetch(`/api/v1/orders${query}`);
  return handleResponse<OrderResponse[]>(response);
}

export async function createOrder(payload: CreateOrderRequest): Promise<OrderResponse> {
  const response = await fetch('/api/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<OrderResponse>(response);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<OrderResponse> {
  const response = await fetch(`/api/v1/orders/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse<OrderResponse>(response);
}

export async function cancelOrder(id: string): Promise<OrderResponse> {
  const response = await fetch(`/api/v1/orders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return handleResponse<OrderResponse>(response);
}

export async function fetchNotifications(
  orderId?: string,
): Promise<NotificationResponse[]> {
  const query = orderId ? `?orderId=${encodeURIComponent(orderId)}` : '';
  const response = await fetch(`/api/v1/notifications${query}`);
  return handleResponse<NotificationResponse[]>(response);
}

export async function clearNotifications(): Promise<void> {
  const response = await fetch('/api/v1/notifications', { method: 'DELETE' });
  return handleResponse<void>(response);
}
