import { Bell, Trash2, X } from 'lucide-react';
import type { NotificationResponse } from '../types';
import { EventTypeBadge } from './StatusBadge';

interface NotificationsFeedProps {
  notifications: NotificationResponse[];
  selectedOrderId: string | null;
  notificationServiceOnline: boolean;
  onClearFilter: () => void;
  onClearFeed: () => Promise<void>;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function NotificationsFeed({
  notifications,
  selectedOrderId,
  notificationServiceOnline,
  onClearFilter,
  onClearFeed,
}: NotificationsFeedProps) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 p-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-slate-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Kafka Notifications
            </h2>
            <p className="text-xs text-slate-500">
              Consumed from <code className="text-slate-700">order-events</code>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearFeed}
          disabled={notifications.length === 0 || !notificationServiceOnline}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {selectedOrderId && (
        <div className="flex items-center justify-between border-b border-indigo-100 bg-indigo-50 px-4 py-2 text-xs text-indigo-700">
          <span>
            Showing events for order <code className="font-semibold">{selectedOrderId.slice(0, 8)}...</code>
          </span>
          <button
            type="button"
            onClick={onClearFilter}
            className="inline-flex items-center gap-1 font-medium hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            Clear filter
          </button>
        </div>
      )}

      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto max-h-[680px]">
        {!notificationServiceOnline ? (
          <div className="p-8 text-center text-sm text-rose-600">
            Notification Service is unreachable on <code className="font-semibold">http://localhost:8081</code>. Restart it so the new notifications endpoint is active.
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No Kafka notifications yet. Create or update an order to watch it appear here live.
          </div>
        ) : (
          notifications.map((item) => (
            <div key={item.eventId} className="p-4 transition hover:bg-slate-50">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <EventTypeBadge eventType={item.eventType} />
                <span className="text-[11px] text-slate-400">
                  {formatTime(item.receivedAt)}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-700">
                To: {item.customerEmail}
              </p>
              <p className="mt-1 text-sm text-slate-800">{item.message}</p>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">
                  {item.topic}
                </span>
                <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono text-amber-700 ring-1 ring-inset ring-amber-200">
                  P{item.partition}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">
                  offset {item.offset}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-500" title={item.orderId}>
                  key {item.orderId.slice(0, 8)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

}
