import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  DELIVERY_SLOTS,
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODES,
  SERVICE_NEIGHBORHOODS,
  STANDARD_DELIVERY_FEE,
} from '../data/catalog';
import { CartItem, OrderRecord, PaymentMethod } from '../types';
import { formatCurrency } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';
import { SavingsBadge } from './SavingsBadge';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  defaultNeighborhood?: string;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onTrackNewOrder: (orderId: string) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartCheckoutDrawer({
  isOpen,
  onClose,
  items,
  defaultNeighborhood,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onTrackNewOrder,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [neighborhood, setNeighborhood] = useState(
    defaultNeighborhood || SERVICE_NEIGHBORHOODS[0]
  );
  const [street, setStreet] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState(DELIVERY_SLOTS[0].id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('kuraimi');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  useEffect(() => {
    if (defaultNeighborhood) {
      setNeighborhood(defaultNeighborhood);
    }
  }, [defaultNeighborhood]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const discount = (() => {
    if (!appliedPromo) return 0;
    const promo = PROMO_CODES[appliedPromo];
    if (!promo) return 0;
    if (promo.minSubtotal && subtotal < promo.minSubtotal) return 0;
    if (promo.type === 'percent') {
      return Math.round((subtotal * promo.value) / 100);
    }
    return Math.min(promo.value, subtotal);
  })();

  const netAfterDiscount = Math.max(0, subtotal - discount);
  const qualifiesForFreeDelivery = netAfterDiscount >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    items.length === 0 || qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const total = netAfterDiscount + deliveryFee;
  const remainingForFree = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - netAfterDiscount
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const promo = PROMO_CODES[code];
    if (!promo) {
      setPromoFeedback('الكود غير صالح. جرب Q15 أو HALA.');
      return;
    }
    if (promo.minSubtotal && subtotal < promo.minSubtotal) {
      setPromoFeedback(
        `كود ${code} يتطلب طلباً بقيمة ${formatCurrency(promo.minSubtotal)} على الأقل.`
      );
      return;
    }
    setAppliedPromo(code);
    setPromoFeedback(`تم تطبيق: ${promo.label}`);
  };

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim() || customerName.trim().length < 2) {
      setFormError('يرجى إدخال الاسم الكامل للمستلم.');
      return;
    }
    const cleanPhone = phone.replace(/[\s-]/g, '').trim();
    if (!/^(7\d{8}|0\d{8,9})$/.test(cleanPhone)) {
      setFormError(
        'يرجى إدخال رقم هاتف صحيح مكون من 9 أو 10 أرقام (مثلاً 771234567).'
      );
      return;
    }
    if (!street.trim() || street.trim().length < 4) {
      setFormError('يرجى إدخال اسم الشارع ورقم المبنى لتسهيل وصول المندوب.');
      return;
    }

    const slotObj =
      DELIVERY_SLOTS.find((s) => s.id === selectedSlotId) ?? DELIVERY_SLOTS[0];

    const newOrder: OrderRecord = {
      id: `Q-${Math.floor(5000 + Math.random() * 4900)}`,
      createdAt: 'الآن',
      customerName: customerName.trim(),
      phone: cleanPhone,
      neighborhood,
      street: street.trim(),
      deliverySlot: `${slotObj.dayLabel} · ${slotObj.timeWindow}`,
      paymentMethod,
      statusStep: 0,
      subtotal,
      discount,
      deliveryFee,
      total,
      items: [...items],
    };

    onPlaceOrder(newOrder);
    onClearCart();
    setConfirmedOrder(newOrder);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoFeedback(null);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات وإتمام الطلب"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-lg bg-white dark:bg-[#111827] h-full flex flex-col justify-between shadow-2xl border-r border-slate-200 dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="الرجوع إلى السلة"
                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {step === 'cart'
                ? 'سلة المشتريات'
                : step === 'checkout'
                ? 'موعد التوصيل والدفع'
                : 'تم تأكيد الطلب'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-6 space-y-6">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-7 h-7 text-[var(--brand-ink)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-mono font-semibold text-[var(--brand-ink)] mb-1">
                    #{confirmedOrder.id}
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    تم استلام طلبك بنجاح
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    سيصلك المندوب في {confirmedOrder.neighborhood} خلال{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {confirmedOrder.deliverySlot}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <div className="border-t border-b border-slate-200 dark:border-white/10 py-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>المستلم</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {confirmedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>العنوان</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {confirmedOrder.neighborhood}، {confirmedOrder.street}
                  </span>
                </div>
                <div className="flex justify-between text-slate-900 dark:text-white font-bold pt-2 border-t border-slate-100 dark:border-white/10">
                  <span>الإجمالي</span>
                  <span className="tabular-nums">
                    {formatCurrency(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onTrackNewOrder(confirmedOrder.id);
                    onClose();
                  }}
                  className="w-full h-11 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  تتبع حالة الطلب الآن
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    onClose();
                  }}
                  className="w-full h-11 bg-white dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 hover:border-slate-300 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  العودة للتسوق
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#F4F6F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center mx-auto mb-4 text-slate-400">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="font-display text-base font-bold text-slate-900 dark:text-white mb-1">
                سلة المشتريات فارغة
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                أضف احتياجاتك من الكتالوج أو أحد بوكسات التوفير لتبدأ طلبك.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                تصفح المنتجات
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-6">
              {/* Free delivery threshold */}
              <div className="p-4 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mb-2 tabular-nums">
                  {qualifiesForFreeDelivery
                    ? 'طلبك مؤهل للتوصيل المجاني لباب المنزل'
                    : `أضف بقيمة ${formatCurrency(remainingForFree)} للحصول على توصيل مجاني`}
                </p>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand)] transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (netAfterDiscount / FREE_DELIVERY_THRESHOLD) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-slate-200 dark:divide-white/10">
                {items.map((item) => (
                  <div key={item.key} className="py-4 flex items-start gap-3.5">
                    <ProductVisual
                      image={item.image}
                      svgMotif={item.svgMotif}
                      alt={item.name}
                      className="w-18 h-16 rounded-xl shrink-0 border border-slate-200 dark:border-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.variantLabel ? `${item.variantLabel} · ` : ''}
                        {item.unit}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-200 dark:border-white/15 rounded-xl bg-white dark:bg-[#0F1520]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`زيادة كمية ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`إنقاص كمية ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-left">
                            <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums block">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                            {item.originalPrice &&
                              item.originalPrice > item.price && (
                                <SavingsBadge
                                  amount={
                                    (item.originalPrice - item.price) *
                                    item.quantity
                                  }
                                  variant="inline"
                                  className="mt-0.5"
                                />
                              )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`حذف ${item.name}`}
                            className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <form
                onSubmit={handleApplyPromo}
                className="pt-2 border-t border-slate-200 dark:border-white/10"
              >
                <label
                  htmlFor="promo-code"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
                >
                  كود الخصم (جرب Q15 أو HALA)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="أدخل الكود"
                    className="flex-1 h-10 px-3 bg-white dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 rounded-xl text-sm font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    تطبيق
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`text-xs mt-1.5 ${
                      appliedPromo
                        ? 'text-[var(--brand-ink)]'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {promoFeedback}
                  </p>
                )}
              </form>
            </div>
          ) : (
            /* Step 2: Checkout Form */
            <form
              id="checkout-form"
              onSubmit={handleSubmitCheckout}
              className="space-y-6"
            >
              {/* Delivery Time Slot */}
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                  1. اختر موعد التوصيل المناسب
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {DELIVERY_SLOTS.map((slot) => {
                    const selected = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                            : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F1520] hover:border-slate-300'
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {slot.dayLabel} · {slot.timeWindow}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {slot.availability}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Address & Contact */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/10">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  2. عنوان التوصيل
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="cust-name"
                      className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                    >
                      الاسم الكامل
                    </label>
                    <input
                      id="cust-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="محمد الحمادي"
                      className="w-full h-10 px-3 bg-white dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cust-phone"
                      className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                    >
                      رقم الجوال
                    </label>
                    <input
                      id="cust-phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="771234567"
                      className="w-full h-10 px-3 bg-white dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 rounded-xl text-sm text-right font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="cust-neighborhood"
                      className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                    >
                      المدينة والحي
                    </label>
                    <select
                      id="cust-neighborhood"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                    >
                      {SERVICE_NEIGHBORHOODS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="cust-street"
                      className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                    >
                      الشارع ورقم المبنى
                    </label>
                    <input
                      id="cust-street"
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="شارع حدة، مبنى 22"
                      className="w-full h-10 px-3 bg-white dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="pt-4 border-t border-slate-200 dark:border-white/10">
                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                  3. وسيلة الدفع الآمنة
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        id: 'kuraimi',
                        label: 'حوالة الكريمي',
                        note: 'حساب مباشر / حاسب',
                      },
                      {
                        id: 'jawali',
                        label: 'محفظة جوالي',
                        note: 'دفع إلكتروني فوري',
                      },
                      {
                        id: 'card',
                        label: 'بطاقة بنكية',
                        note: 'فيزا أو ماستركارد',
                      },
                      {
                        id: 'cod',
                        label: 'عند الاستلام',
                        note: 'نقداً للمندوب',
                      },
                    ] as const
                  ).map((method) => {
                    const selected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                            : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F1520] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <CreditCard
                            className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {method.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {method.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 rounded-xl p-3"
                >
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-white/10 bg-[#F4F6F9] dark:bg-[#0F1520] space-y-3 shrink-0">
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums font-medium text-slate-900 dark:text-white">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[var(--brand-ink)] font-medium">
                  <span>الخصم ({appliedPromo})</span>
                  <span className="tabular-nums">
                    -{formatCurrency(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>رسوم التوصيل</span>
                <span className="tabular-nums font-medium text-slate-900 dark:text-white">
                  {deliveryFee === 0 ? 'مجاني' : formatCurrency(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-white/10">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-11 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                متابعة لتحديد موعد التوصيل والدفع
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full h-11 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer tabular-nums"
              >
                تأكيد الطلب الآن · {formatCurrency(total)}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
