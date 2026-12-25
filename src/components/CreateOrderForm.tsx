import { useState, type FormEvent } from 'react';
import { PlusCircle } from 'lucide-react';
import { ApiError } from '../api';
import type { CreateOrderRequest } from '../types';

interface CreateOrderFormProps {
  onCreate: (payload: CreateOrderRequest) => Promise<void>;
}

const INITIAL_FORM = {
  customerName: '',
  customerEmail: '',
  productName: '',
  quantity: '1',
  unitPrice: '',
};

export function CreateOrderForm({ onCreate }: CreateOrderFormProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const parsedQty = Number(form.quantity);
  const parsedPrice = Number(form.unitPrice);
  const previewTotal =
    Number.isFinite(parsedQty) && parsedQty > 0 && Number.isFinite(parsedPrice) && parsedPrice > 0
      ? parsedQty * parsedPrice
      : 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      await onCreate({
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim(),
        productName: form.productName.trim(),
        quantity: Number(form.quantity),
        unitPrice: Number(form.unitPrice),
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        if (err.validationErrors) {
          setFieldErrors(err.validationErrors);
        }
      } else {
        setErrorMessage('Could not reach Order Service (port 8080).');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Create Order</h2>
          <p className="text-xs text-slate-500">
            Saves to PostgreSQL and publishes <code className="text-slate-700">ORDER_CREATED</code> to Kafka
          </p>
        </div>
        {previewTotal > 0 && (
          <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-right">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
              Est. Total
            </div>
            <div className="text-sm font-semibold text-slate-900">
              ₹{previewTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Customer Name
          </label>
          <input
            type="text"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder="Rohan Verma"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.customerName && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerName}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Customer Email
          </label>
          <input
            type="email"
            value={form.customerEmail}
            onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
            placeholder="rohan@example.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.customerEmail && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerEmail}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Product Name
          </label>
          <input
            type="text"
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            placeholder="Mechanical Keyboard"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.productName && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.productName}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            max="1000"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.quantity && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.quantity}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Unit Price (₹)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={form.unitPrice}
            onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
            placeholder="799.00"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.unitPrice && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.unitPrice}</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? 'Creating...' : 'Place Order'}
        </button>
      </div>
    </form>
  );
}
