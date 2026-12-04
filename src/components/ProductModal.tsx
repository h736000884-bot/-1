import { useEffect, useState } from 'react';
import { Barcode, Check, ExternalLink, Minus, Plus, X } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';
import { SavingsBadge } from './SavingsBadge';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddWithVariant: (
    product: Product,
    quantity: number,
    variantId?: string
  ) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddWithVariant,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<
    string | undefined
  >(undefined);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(product.variants?.[0]?.id);
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = product.variants?.find(
    (v) => v.id === selectedVariantId
  );
  const activePrice = activeVariant ? activeVariant.price : product.price;
  const activeOriginal = activeVariant
    ? activeVariant.originalPrice
    : product.originalPrice;
  const savingsAmount =
    activeOriginal && activeOriginal > activePrice
      ? activeOriginal - activePrice
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-white/10 max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-6 bg-white border-b md:border-b-0 md:border-l border-slate-100 dark:border-white/10">
          <ProductVisual
            image={product.image}
            svgMotif={product.svgMotif}
            alt={product.name}
            className="w-full h-64 md:h-full min-h-[280px]"
          />
        </div>

        {/* Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {product.categoryLabel} · {product.unit}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق نافذة المنتج"
                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2
              id="pdp-title"
              className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mb-3"
            >
              {product.name}
            </h2>

            <div className="mb-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatCurrency(activePrice)}
                </span>
                {activeOriginal && (
                  <span className="text-sm text-slate-400 dark:text-slate-500 line-through tabular-nums">
                    {formatCurrency(activeOriginal)}
                  </span>
                )}
                <span className="text-xs text-[var(--brand-ink)] font-medium mr-auto">
                  متوفر للتوصيل اليوم
                </span>
              </div>
              {savingsAmount > 0 && (
                <SavingsBadge
                  amount={savingsAmount}
                  size="md"
                  className="mt-2"
                />
              )}
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Barcode
                  className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <span>الباركود:</span>
                <span
                  className="font-mono tabular-nums text-slate-700 dark:text-slate-300 select-all"
                  dir="ltr"
                >
                  {product.barcode ?? 'غير متوفر'}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
              {product.description}
            </p>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  اختر الحجم:
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === selectedVariantId;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                            : 'bg-white dark:bg-[#0F1520] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-slate-300'
                        }`}
                      >
                        {variant.label} · {formatCurrency(variant.price)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Highlights */}
            <ul className="space-y-1.5 border-t border-slate-100 dark:border-white/10 pt-4 mb-4">
              {product.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300"
                >
                  <Check
                    className="w-3.5 h-3.5 text-[var(--brand-ink)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {product.sourceUrl && (
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-ink)] hover:underline mb-4"
              >
                <span>عرض صفحة المنتج الأصلية</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
            <div className="inline-flex items-center border border-slate-200 dark:border-white/15 rounded-xl bg-white dark:bg-[#0F1520] shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="زيادة الكمية"
                className="w-10 h-11 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="إنقاص الكمية"
                className="w-10 h-11 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddWithVariant(product, quantity, selectedVariantId);
                onClose();
              }}
              className="flex-1 h-11 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors px-5 cursor-pointer tabular-nums"
            >
              أضف للسلة · {formatCurrency(activePrice * quantity)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
