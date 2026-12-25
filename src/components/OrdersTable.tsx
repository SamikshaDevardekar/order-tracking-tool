import { Filter, Package } from 'lucide-react';
import type { OrderResponse, OrderStatus } from '../types';
import { OrderStatusBadge } from './StatusBadge';

interface OrdersTableProps {
  orders: OrderResponse[];
  statusFilter: OrderStatus | 'ALL';
  selectedOrderId: string | null;
  busyOrderId: string | null;
  orderServiceOnline: boolean;
  onFilterChange: (status: OrderStatus | 'ALL') => void;
  onSelectOrder: (orderId: string | null) => void;
  onStatusChange: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
}

const FILTERS: Array<OrderStatus | 'ALL'> = [
  'ALL',
  'CREATED',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

function getNextStatus(status: OrderStatus): OrderStatus | null {
  switch (status) {
    case 'CREATED':
      return 'CONFIRMED';
    case 'CONFIRMED':
      return 'SHIPPED';
    case 'SHIPPED':
      return 'DELIVERED';
    default:
      return null;
  }
}

function getNextActionLabel(nextStatus: OrderStatus): string {
  switch (nextStatus) {
    case 'CONFIRMED':
      return 'Confirm';
    case 'SHIPPED':
      return 'Ship';
    case 'DELIVERED':
      return 'Deliver';
    default:
      return nextStatus;
  }
}

export function OrdersTable({
  orders,
  statusFilter,
  selectedOrderId,
  busyOrderId,
  orderServiceOnline,
  onFilterChange,
  onSelectOrder,
  onStatusChange,
  onCancelOrder,
}: OrdersTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-slate-600" />
          <h2 className="text-base font-semibold text-slate-900">Orders</h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {orders.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => onFilterChange(filter)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                statusFilter === filter
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {!orderServiceOnline ? (
        <div className="p-8 text-center text-sm text-rose-600">
          Order Service is unreachable on <code className="font-semibold">http://localhost:8080</code>. Start it from IntelliJ or Maven and refresh.
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No orders found. Place an order above to publish your first Kafka event.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Order / Customer</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const nextStatus = getNextStatus(order.status);
                const canCancel = order.status === 'CREATED' || order.status === 'CONFIRMED';
                const isSelected = selectedOrderId === order.id;
                const isBusy = busyOrderId === order.id;

                return (
                  <tr
                    key={order.id}
                    className={`transition ${isSelected ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{order.customerName}</div>
                      <div className="text-xs text-slate-500">{order.customerEmail}</div>
                      <div
                        className="mt-0.5 font-mono text-[11px] text-slate-400"
                        title={order.id}
                      >
                        {order.id.slice(0, 8)}...
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-900">{order.productName}</div>
                      <div className="text-xs text-slate-500">
                        Qty {order.quantity} × ₹{Number(order.unitPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                      ₹{Number(order.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectOrder(isSelected ? null : order.id)}
                          title="Filter notifications for this order"
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset transition ${
                            isSelected
                              ? 'bg-indigo-600 text-white ring-indigo-600'
                              : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Filter className="h-3 w-3" />
                          Events
                        </button>

                        {nextStatus && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onStatusChange(order.id, nextStatus)}
                            className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200 transition hover:bg-indigo-100 disabled:opacity-50"
                          >
                            {getNextActionLabel(nextStatus)}
                          </button>
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onCancelOrder(order.id)}
                            className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
