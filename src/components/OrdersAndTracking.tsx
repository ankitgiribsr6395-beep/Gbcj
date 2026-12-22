import React, { useState } from 'react';
import {
  CheckCircle2,
  Package,
  Search,
  Truck,
  XCircle,
  Clock,
  Box,
} from 'lucide-react';
import type { Language, Order, OrderStatus } from '../types/store';
import {
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  t,
} from '../lib/i18n';
import { toDate } from '../lib/firebase';

const ORDER_STEPS: OrderStatus[] = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

function OrderStepIcon({ step, active }: { step: OrderStatus; active: boolean }) {
  const cls = `h-4 w-4 ${active ? 'text-white' : 'text-[#546A5E]'}`;
  switch (step) {
    case 'placed':
      return <Clock className={cls} />;
    case 'confirmed':
      return <CheckCircle2 className={cls} />;
    case 'packed':
      return <Box className={cls} />;
    case 'shipped':
      return <Truck className={cls} />;
    default:
      return <Package className={cls} />;
  }
}

export const OrderTimeline: React.FC<{ status: OrderStatus; lang: Language }> = ({
  status,
  lang,
}) => {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-800">
        <XCircle className="h-4 w-4 shrink-0" />
        {getOrderStatusLabel('cancelled', lang)}
      </div>
    );
  }

  const currentIdx = ORDER_STEPS.indexOf(status);

  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {ORDER_STEPS.map((step, idx) => {
        const completed = idx <= currentIdx;
        return (
          <div key={step} className="flex flex-col items-center text-center">
            <div className="relative flex items-center justify-center w-full">
              {idx > 0 && (
                <div
                  className={`absolute left-0 right-1/2 top-1/2 h-0.5 -translate-y-1/2 ${
                    idx <= currentIdx ? 'bg-[#1B6B3A]' : 'bg-[#DCE6DF]'
                  }`}
                />
              )}
              {idx < ORDER_STEPS.length - 1 && (
                <div
                  className={`absolute left-1/2 right-0 top-1/2 h-0.5 -translate-y-1/2 ${
                    idx < currentIdx ? 'bg-[#1B6B3A]' : 'bg-[#DCE6DF]'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                  completed
                    ? 'bg-[#1B6B3A] border-[#1B6B3A]'
                    : 'bg-white border-[#DCE6DF]'
                }`}
              >
                <OrderStepIcon step={step} active={completed} />
              </div>
            </div>
            <span
              className={`mt-2 text-[10px] sm:text-xs leading-tight ${
                completed ? 'font-semibold text-[#12261C]' : 'text-[#546A5E]'
              }`}
            >
              {getOrderStatusLabel(step, lang)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

interface OrdersViewProps {
  orders: Order[];
  lang: Language;
  isSignedIn: boolean;
  loading: boolean;
  onLogin: () => void;
  onCancelOrder: (orderId: string) => Promise<void>;
  onSelectTrack: (orderCode: string) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  lang,
  isSignedIn,
  loading,
  onLogin,
  onCancelOrder,
  onSelectTrack,
}) => {
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const copy = t(lang);

  if (!isSignedIn) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Package className="mx-auto h-12 w-12 text-[#8CA394]" />
        <h2 className="mt-4 text-2xl font-bold text-[#12261C]">{copy.myOrders}</h2>
        <p className="mt-2 text-sm text-[#546A5E]">{copy.loginRequiredOrders}</p>
        <button
          type="button"
          onClick={onLogin}
          className="mt-6 rounded-xl bg-[#1B6B3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[46px]"
        >
          {copy.customerLogin}
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#E0E8E2]">
        <h1 className="text-2xl font-bold text-[#12261C]">{copy.myOrders}</h1>
        <span className="text-xs text-[#546A5E] font-mono tabular-nums">
          {orders.length} {lang === 'hi' ? 'ऑर्डर' : 'orders'}
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-[#546A5E]">
          {lang === 'hi' ? 'ऑर्डर लोड हो रहे हैं...' : 'Loading your orders...'}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center">
          <Package className="mx-auto h-11 w-11 text-[#8CA394]" />
          <p className="mt-3 text-sm text-[#546A5E]">{copy.noOrders}</p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => {
            const created = toDate(order.createdAt);
            const dateLabel = created
              ? created.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : '';
            return (
              <article
                key={order.id}
                className="rounded-2xl bg-white border border-[#E0E8E2] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EFF4F0]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#546A5E]">
                      <span className="font-mono font-semibold text-[#12261C] tabular-nums">
                        {order.orderCode}
                      </span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{dateLabel}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{getPaymentMethodLabel(order.paymentMethod, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getPaymentStatusLabel(order.paymentStatus, lang)}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#314A3D]">
                      {order.customerName} · {order.district}, {order.state} ({order.pincode})
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-mono font-bold tabular-nums text-[#12261C]">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <div
                      className={`text-xs font-semibold ${
                        order.status === 'cancelled'
                          ? 'text-red-700'
                          : order.status === 'delivered'
                          ? 'text-[#1B6B3A]'
                          : 'text-amber-800'
                      }`}
                    >
                      {getOrderStatusLabel(order.status, lang)}
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <OrderTimeline status={order.status} lang={lang} />
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFF4F0] space-y-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="text-[#314A3D] truncate">
                        {lang === 'hi' ? item.nameHi : item.nameEn}{' '}
                        <span className="text-[#546A5E] font-mono text-xs">
                          ×{item.quantity} ({item.unit})
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-[#12261C] shrink-0">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#546A5E]">
                    {order.courierName && (
                      <span>
                        {order.courierName}
                        {order.trackingNumber ? ` · ${order.trackingNumber}` : ''}
                      </span>
                    )}
                    {!order.courierName && order.estimatedDelivery && (
                      <span>
                        {lang === 'hi' ? 'अनुमानित डिलीवरी: ' : 'Est. delivery: '}
                        {order.estimatedDelivery}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectTrack(order.orderCode)}
                      className="rounded-lg border border-[#1B6B3A]/30 bg-[#E8F5EC] px-3.5 py-2 text-xs font-semibold text-[#1B6B3A] hover:bg-[#d8eedf] min-h-[38px]"
                    >
                      {copy.trackOrderBtn}
                    </button>
                    {order.status === 'placed' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={async () => {
                          setCancellingId(order.id);
                          try {
                            await onCancelOrder(order.id);
                          } finally {
                            setCancellingId(null);
                          }
                        }}
                        className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 min-h-[38px]"
                      >
                        {cancellingId === order.id ? '...' : copy.cancelOrder}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

interface TrackOrderViewProps {
  orders: Order[];
  initialQuery: string;
  lang: Language;
  isSignedIn: boolean;
  onLogin: () => void;
}

export const TrackOrderView: React.FC<TrackOrderViewProps> = ({
  orders,
  initialQuery,
  lang,
  isSignedIn,
  onLogin,
}) => {
  const [queryText, setQueryText] = useState(initialQuery);
  const [selectedCode, setSelectedCode] = useState(initialQuery);
  const copy = t(lang);

  React.useEffect(() => {
    if (initialQuery) {
      setQueryText(initialQuery);
      setSelectedCode(initialQuery);
    }
  }, [initialQuery]);

  const foundOrder = orders.find(
    (o) => o.orderCode.toLowerCase() === (selectedCode || queryText).trim().toLowerCase()
  );

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12">
      <div className="max-w-xl">
        <h1 className="text-2xl font-bold text-[#12261C]">{copy.trackOrderBtn}</h1>
        <p className="mt-1.5 text-sm text-[#546A5E]">
          {lang === 'hi'
            ? 'अपने ऑर्डर कोड से पैकिंग, डिस्पैच और डिलीवरी की ताज़ा स्थिति देखें।'
            : 'Enter your Order Code to check live packing, dispatch, and delivery progress.'}
        </p>
      </div>

      {!isSignedIn ? (
        <div className="mt-6 rounded-2xl bg-white border border-[#E0E8E2] p-8 text-center">
          <p className="text-sm text-[#546A5E]">{copy.loginRequiredOrders}</p>
          <button
            type="button"
            onClick={onLogin}
            className="mt-4 rounded-xl bg-[#1B6B3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[46px]"
          >
            {copy.customerLogin}
          </button>
        </div>
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSelectedCode(queryText.trim());
            }}
            className="mt-6 flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#546A5E]" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder={copy.trackPlaceholder}
                className="w-full rounded-xl border border-[#E0E8E2] bg-white pl-10 pr-4 py-3 text-sm font-mono text-[#12261C] focus:border-[#1B6B3A] focus:outline-none min-h-[48px]"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#1B6B3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[48px] whitespace-nowrap"
            >
              {copy.trackBtn}
            </button>
          </form>

          {orders.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {orders.slice(0, 6).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setQueryText(o.orderCode);
                    setSelectedCode(o.orderCode);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-mono border transition-colors min-h-[36px] ${
                    foundOrder?.id === o.id
                      ? 'border-[#1B6B3A] bg-[#E8F5EC] text-[#1B6B3A] font-semibold'
                      : 'border-[#E0E8E2] bg-white text-[#546A5E] hover:text-[#12261C]'
                  }`}
                >
                  {o.orderCode}
                </button>
              ))}
            </div>
          )}

          {foundOrder ? (
            <div className="mt-8 rounded-2xl bg-white border border-[#E0E8E2] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EFF4F0]">
                <div>
                  <span className="text-xs text-[#546A5E]">
                    {lang === 'hi' ? 'ऑर्डर कोड' : 'Order Code'}
                  </span>
                  <h2 className="text-xl font-mono font-bold text-[#12261C] tabular-nums">
                    {foundOrder.orderCode}
                  </h2>
                  <p className="mt-1 text-sm text-[#314A3D]">
                    {foundOrder.customerName} · {foundOrder.address}, {foundOrder.district},{' '}
                    {foundOrder.state} - {foundOrder.pincode}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[#546A5E]">
                    {lang === 'hi' ? 'वर्तमान स्थिति' : 'Current Status'}
                  </span>
                  <div className="text-base font-bold text-[#1B6B3A]">
                    {getOrderStatusLabel(foundOrder.status, lang)}
                  </div>
                  <div className="text-xs text-[#546A5E] font-mono tabular-nums mt-0.5">
                    ₹{foundOrder.totalAmount.toLocaleString('en-IN')} ·{' '}
                    {getPaymentStatusLabel(foundOrder.paymentStatus, lang)}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <OrderTimeline status={foundOrder.status} lang={lang} />
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#EFF4F0] text-sm">
                <div>
                  <div className="text-xs text-[#546A5E]">
                    {lang === 'hi' ? 'कूरियर पार्टनर' : 'Courier Partner'}
                  </div>
                  <div className="font-medium text-[#12261C] mt-0.5">
                    {foundOrder.courierName || (lang === 'hi' ? 'असाइन किया जा रहा है' : 'Assigning shortly')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#546A5E]">
                    {lang === 'hi' ? 'ट्रैकिंग नंबर' : 'Tracking Number'}
                  </div>
                  <div className="font-mono font-medium text-[#12261C] mt-0.5">
                    {foundOrder.trackingNumber || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#546A5E]">
                    {lang === 'hi' ? 'अनुमानित डिलीवरी' : 'Estimated Delivery'}
                  </div>
                  <div className="font-medium text-[#12261C] mt-0.5">
                    {foundOrder.estimatedDelivery || '4-6 days'}
                  </div>
                </div>
              </div>
            </div>
          ) : selectedCode ? (
            <div className="mt-8 rounded-2xl bg-white border border-[#E0E8E2] p-8 text-center text-sm text-[#546A5E]">
              {lang === 'hi'
                ? `ऑर्डर कोड "${selectedCode}" आपके खाते में नहीं मिला।`
                : `No order with code "${selectedCode}" was found under your account.`}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
};
