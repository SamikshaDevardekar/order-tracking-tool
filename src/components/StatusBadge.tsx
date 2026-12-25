import type { OrderEventType, OrderStatus } from '../types';

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  CREATED: 'bg-sky-50 text-sky-700 ring-sky-200',
  CONFIRMED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  SHIPPED: 'bg-amber-50 text-amber-700 ring-amber-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
};

const EVENT_TYPE_STYLES: Record<OrderEventType, string> = {
  ORDER_CREATED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ORDER_STATUS_UPDATED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  ORDER_CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ORDER_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function EventTypeBadge({ eventType }: { eventType: OrderEventType }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${EVENT_TYPE_STYLES[eventType]}`}
    >
      {eventType}
    </span>
  );
}
