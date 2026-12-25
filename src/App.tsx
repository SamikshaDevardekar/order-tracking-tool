import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Radio } from 'lucide-react';
import {
  ApiError,
  cancelOrder,
  clearNotifications,
  createOrder,
  fetchNotifications,
  fetchOrders,
  updateOrderStatus,
} from './api';
import { CreateOrderForm } from './components/CreateOrderForm';
import { NotificationsFeed } from './components/NotificationsFeed';
import { OrdersTable } from './components/OrdersTable';
import type {
  CreateOrderRequest,
  NotificationResponse,
  OrderResponse,
  OrderStatus,
} from './types';

function ServicePill({ label, online }: { label: string; online: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        online
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
          : 'bg-rose-50 text-rose-700 ring-rose-200'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-rose-500'}`}
      />
      {label}
    </span>
  );
}

export default function App() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [allOrdersCount, setAllOrdersCount] = useState<OrderResponse[]>([]);
  const [notifications, setNotifications] = useState<NotificationResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderServiceOnline, setOrderServiceOnline] = useState(true);
  const [notificationServiceOnline, setNotificationServiceOnline] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setRefreshing(true);

      const filterParam = statusFilter === 'ALL' ? undefined : statusFilter;

      const [ordersResult, allOrdersResult, notificationsResult] =
        await Promise.allSettled([
          fetchOrders(filterParam),
          statusFilter === 'ALL' ? Promise.resolve(null) : fetchOrders(),
          fetchNotifications(selectedOrderId ?? undefined),
        ]);

      if (ordersResult.status === 'fulfilled') {
        setOrders(ordersResult.value);
        setOrderServiceOnline(true);
        if (statusFilter === 'ALL') {
          setAllOrdersCount(ordersResult.value);
        } else if (allOrdersResult.status === 'fulfilled' && allOrdersResult.value) {
          setAllOrdersCount(allOrdersResult.value);
        }
      } else {
        setOrderServiceOnline(false);
      }

      if (notificationsResult.status === 'fulfilled') {
        setNotifications(notificationsResult.value);
        setNotificationServiceOnline(true);
      } else {
        setNotificationServiceOnline(false);
      }

      if (showSpinner) setRefreshing(false);
    },
    [statusFilter, selectedOrderId],
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      void loadData();
    }, 2500);
    return () => window.clearInterval(timer);
  }, [autoRefresh, loadData]);

  async function handleCreateOrder(payload: CreateOrderRequest) {
    setActionError(null);
    await createOrder(payload);
    // Give Kafka a moment to deliver so the notification appears right away
    await loadData();
    window.setTimeout(() => void loadData(), 600);
  }

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setActionError(null);
    setBusyOrderId(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
      await loadData();
      window.setTimeout(() => void loadData(), 600);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to update order status.');
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleCancelOrder(orderId: string) {
    setActionError(null);
    setBusyOrderId(orderId);
    try {
      await cancelOrder(orderId);
      await loadData();
      window.setTimeout(() => void loadData(), 600);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to cancel order.');
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleClearFeed() {
    setActionError(null);
    try {
      await clearNotifications();
      await loadData();
    } catch {
      setActionError('Failed to clear notifications.');
    }
  }

  const activeCount = allOrdersCount.filter(
    (o) => o.status === 'CREATED' || o.status === 'CONFIRMED' || o.status === 'SHIPPED',
  ).length;
  const deliveredCount = allOrdersCount.filter((o) => o.status === 'DELIVERED').length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Order Management System
            </h1>
            <p className="text-xs text-slate-500">
              React + TypeScript + Tailwind dashboard for Apache Kafka microservices
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ServicePill label="Order :8080" online={orderServiceOnline} />
            <ServicePill label="Notification :8081" online={notificationServiceOnline} />

            <button
              type="button"
              onClick={() => setAutoRefresh((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition ${
                autoRefresh
                  ? 'bg-indigo-50 text-indigo-700 ring-indigo-200'
                  : 'bg-slate-100 text-slate-600 ring-slate-200'
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${autoRefresh ? 'animate-pulse' : ''}`} />
              Live: {autoRefresh ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => void loadData(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {actionError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {actionError}
          </div>
        )}

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Total Orders</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {allOrdersCount.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Active Orders</div>
            <div className="mt-1 text-2xl font-bold text-indigo-600">{activeCount}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Delivered</div>
            <div className="mt-1 text-2xl font-bold text-emerald-600">
              {deliveredCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">
              Kafka Notifications
            </div>
            <div className="mt-1 text-2xl font-bold text-amber-600">
              {notifications.length}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <CreateOrderForm onCreate={handleCreateOrder} />
            <OrdersTable
              orders={orders}
              statusFilter={statusFilter}
              selectedOrderId={selectedOrderId}
              busyOrderId={busyOrderId}
              orderServiceOnline={orderServiceOnline}
              onFilterChange={setStatusFilter}
              onSelectOrder={setSelectedOrderId}
              onStatusChange={handleStatusChange}
              onCancelOrder={handleCancelOrder}
            />
          </div>

          <div className="lg:col-span-4">
            <NotificationsFeed
              notifications={notifications}
              selectedOrderId={selectedOrderId}
              notificationServiceOnline={notificationServiceOnline}
              onClearFilter={() => setSelectedOrderId(null)}
              onClearFeed={handleClearFeed}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
