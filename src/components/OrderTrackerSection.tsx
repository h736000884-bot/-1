import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { OrderRecord, OrderStatusStep, PaymentMethod } from '../types';
import { formatCurrency } from '../utils/formatPrice';

interface OrderTrackerSectionProps {
  orders: OrderRecord[];
  activeOrderId: string;
  onSelectOrder: (orderId: string) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
}

const STEPS: { step: OrderStatusStep; title: string; subtitle: string }[] = [
  {
    step: 0,
    title: 'تم استلام الطلب',
    subtitle: 'تأكيد الفاتورة وحجز موعد التوصيل',
  },
  {
    step: 1,
    title: 'جاري تجهيز المقاضي',
    subtitle: 'انتقاء الأصناف وتغليفها بعناية',
  },
  {
    step: 2,
    title: 'خرج مع المندوب',
    subtitle: 'الشحنة في طريقها إلى عنوانك',
  },
  {
    step: 3,
    title: 'تم التسليم',
    subtitle: 'وصلت الطلبية إلى باب المنزل',
  },
];

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  kuraimi: 'حوالة الكريمي',
  jawali: 'محفظة جوالي',
  card: 'بطاقة بنكية',
  cod: 'الدفع عند الاستلام',
};

export function OrderTrackerSection({
  orders,
  activeOrderId,
  onSelectOrder,
  onAdvanceOrderStatus,
  onReorder,
}: OrderTrackerSectionProps) {
  const [lookupInput, setLookupInput] = useState('');
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);

  const currentOrder =
    orders.find((o) => o.id === activeOrderId) ?? orders[0];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase().replace(/^#/, '');
    if (!cleaned) return;
    const match = orders.find((o) => o.id.toUpperCase() === cleaned);
    if (match) {
      onSelectOrder(match.id);
      setLookupMessage(null);
    } else {
      setLookupMessage(
        `لم يتم العثور على طلب برقم #${cleaned}. جرب رقم الطلب ${orders[0]?.id ?? 'Q-4821'}.`
      );
    }
  };

  if (!currentOrder) return null;

  return (
    <section id="tracking" className="py-14 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[var(--brand-ink)] mb-2">
              متابعة الطلبات المباشرة
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              تتبع طلبك خطوة بخطوة
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5">
              اطلع على حالة تجهيز طلبيتك وموعد وصول المندوب، أو أعد طلب أي فاتورة سابقة بضغطة واحدة.
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex items-center gap-2">
            <label htmlFor="order-lookup" className="sr-only">
              ابحث برقم الطلب
            </label>
            <input
              id="order-lookup"
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="رقم الطلب مثل Q-4821"
              className="h-10 w-48 px-3.5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--brand)] font-mono"
            />
            <button
              type="submit"
              className="h-10 px-4 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              بحث
            </button>
          </form>
        </div>

        {lookupMessage && (
          <p
            className="text-xs text-amber-700 dark:text-amber-400 mb-4"
            role="status"
          >
            {lookupMessage}
          </p>
        )}

        {/* Order Selector Tabs when user has multiple orders */}
        {orders.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4">
            {orders.map((ord) => {
              const selected = ord.id === currentOrder.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => onSelectOrder(ord.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    selected
                      ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                      : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-slate-300'
                  }`}
                >
                  طلب #{ord.id} · {formatCurrency(ord.total)}
                </button>
              );
            })}
          </div>
        )}

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8">
          {/* Top summary bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  #{currentOrder.id}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentOrder.createdAt}</span>
                <span aria-hidden="true">·</span>
                <span>{currentOrder.neighborhood}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                موعد التوصيل: {currentOrder.deliverySlot}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {currentOrder.statusStep < 3 && (
                <button
                  type="button"
                  onClick={() => onAdvanceOrderStatus(currentOrder.id)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/15 hover:border-slate-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تحديث مرحلة التوصيل
                </button>
              )}
              <button
                type="button"
                onClick={() => onReorder(currentOrder)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة طلب نفس المقاضي</span>
              </button>
            </div>
          </div>

          {/* 4-Stage Progress */}
          <div className="py-8 border-b border-slate-200 dark:border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STEPS.map((item) => {
                const isCompleted = currentOrder.statusStep > item.step;
                const isCurrent = currentOrder.statusStep === item.step;

                const StepIcon =
                  item.step === 0
                    ? Clock
                    : item.step === 1
                    ? PackageCheck
                    : item.step === 2
                    ? Truck
                    : CheckCircle2;

                return (
                  <div key={item.step} className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-[var(--brand)] text-white'
                          : isCompleted
                          ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border border-[var(--brand-border)]'
                          : 'bg-[#F4F6F9] dark:bg-white/5 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-white/10'
                      }`}
                    >
                      <StepIcon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        {isCurrent
                          ? 'المرحلة الحالية'
                          : isCompleted
                          ? 'مكتمل'
                          : 'قادم'}
                      </p>
                      <p
                        className={`text-sm font-semibold ${
                          isCurrent || isCompleted
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Receipt & Address Summary */}
          <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                الأصناف داخل الفاتورة ({currentOrder.items.length})
              </h4>
              <div className="divide-y divide-slate-100 dark:divide-white/10">
                {currentOrder.items.map((item) => (
                  <div
                    key={item.key}
                    className="py-2.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="text-slate-700 dark:text-slate-300">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {item.name}
                      </span>
                      {item.variantLabel && (
                        <span className="text-xs text-slate-500 dark:text-slate-400 mr-2">
                          ({item.variantLabel})
                        </span>
                      )}
                      <span className="text-xs text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                        × {item.quantity}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-r lg:border-slate-200 dark:lg:border-white/10 lg:pr-8 space-y-3 text-sm">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                بيانات التوصيل والدفع
              </h4>
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    المستلم:
                  </span>{' '}
                  <span className="font-medium text-slate-900 dark:text-white">
                    {currentOrder.customerName}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    العنوان:
                  </span>{' '}
                  <span className="font-medium text-slate-900 dark:text-white">
                    {currentOrder.neighborhood}، {currentOrder.street}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">
                    طريقة الدفع:
                  </span>{' '}
                  <span className="font-medium text-slate-900 dark:text-white">
                    {PAYMENT_LABELS[currentOrder.paymentMethod] ??
                      'الدفع عند الاستلام'}
                  </span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">
                    {formatCurrency(currentOrder.subtotal)}
                  </span>
                </div>
                {currentOrder.discount > 0 && (
                  <div className="flex justify-between text-[var(--brand-ink)] font-medium">
                    <span>الخصم المطبق</span>
                    <span className="tabular-nums">
                      -{formatCurrency(currentOrder.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>رسوم التوصيل</span>
                  <span className="tabular-nums">
                    {currentOrder.deliveryFee === 0
                      ? 'مجاني'
                      : formatCurrency(currentOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-white/10">
                  <span>الإجمالي</span>
                  <span className="tabular-nums">
                    {formatCurrency(currentOrder.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
