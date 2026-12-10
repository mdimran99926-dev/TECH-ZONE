import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Package, Search, Truck } from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { Order, OrderStatus } from '../types';

interface TrackOrderViewProps {
  orders: Order[];
  initialOrderId?: string;
  onBackToStore: () => void;
}

const STEPS: Array<{ status: OrderStatus; label: string; icon: typeof Clock }> = [
  { status: 'Pending', label: 'Order Placed', icon: Clock },
  { status: 'Processing', label: 'Packing & QC', icon: Package },
  { status: 'Shipped', label: 'Out for Delivery', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: CheckCircle2 },
];

export function TrackOrderView({ orders, initialOrderId, onBackToStore }: TrackOrderViewProps) {
  const [queryId, setQueryId] = useState(initialOrderId || orders[0]?.id || 'TZ-10048');

  const cleanQuery = queryId.replace(/^#/, '').trim().toUpperCase();
  const matchedOrder = orders.find((o) => o.id.toUpperCase() === cleanQuery);
  const currentStepIndex = matchedOrder
    ? STEPS.findIndex((s) => s.status === matchedOrder.status)
    : -1;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">Track Your Order</h1>
          <p className="text-sm text-slate-500">
            Enter your Order ID to view live dispatch and courier milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToStore}
          className="text-sm font-semibold text-violet-700 hover:text-violet-800 inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </button>
      </div>

      {/* Search & Quick Select */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Enter Order ID (e.g. TZ-10048)"
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 font-mono text-sm uppercase focus:outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Recent Orders:</span>
          {orders.slice(0, 5).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setQueryId(o.id)}
              className={`px-2.5 py-1 rounded-md font-mono font-semibold border transition-colors ${
                matchedOrder?.id === o.id
                  ? 'bg-violet-700 text-white border-violet-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-violet-300'
              }`}
            >
              #{o.id}
            </button>
          ))}
        </div>
      </div>

      {matchedOrder ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Order Reference</p>
              <h2 className="font-mono font-bold text-xl text-slate-900">#{matchedOrder.id}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Total Amount</p>
              <p className="font-mono tabular-nums font-bold text-xl text-violet-700">
                {formatBDT(matchedOrder.total)}
              </p>
            </div>
          </div>

          {/* 4-Step Progress Timeline */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = idx <= currentStepIndex;
              return (
                <div
                  key={step.status}
                  className={`p-4 rounded-xl border text-center space-y-2 ${
                    completed
                      ? 'bg-violet-50 border-violet-300 text-violet-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center ${
                      completed ? 'bg-violet-700 text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold">{step.label}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2 text-sm">
              <h3 className="font-display font-bold text-slate-900">Recipient Information</h3>
              <p className="text-slate-700 font-medium">{matchedOrder.customerName}</p>
              <p className="text-slate-500 font-mono text-xs">{matchedOrder.customerPhone}</p>
              <p className="text-slate-600">
                {matchedOrder.deliveryAddress}, {matchedOrder.city}
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <h3 className="font-display font-bold text-slate-900">Items Ordered</h3>
              <div className="space-y-2">
                {matchedOrder.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-slate-700">
                    <span>
                      {item.name} × <span className="font-mono">{item.quantity}</span>
                    </span>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatBDT(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="font-display font-semibold text-slate-900">Order ID not found</p>
          <p className="text-sm text-slate-500 mt-1">
            Check the order code or click one of the recent orders above.
          </p>
        </div>
      )}
    </main>
  );
}
