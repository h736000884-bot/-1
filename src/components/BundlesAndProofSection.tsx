import { useState } from 'react';
import { Check, Package, Plus } from 'lucide-react';
import { TESTIMONIALS } from '../data/catalog';
import { Bundle, Product } from '../types';
import { formatCurrency } from '../utils/formatPrice';
import { SavingsBadge } from './SavingsBadge';

interface BundlesAndProofSectionProps {
  bundles: Bundle[];
  onAddBundle: (bundle: Bundle) => void;
  onSelectProduct?: (product: Product) => void;
}

function BundleProductThumb({
  product,
  className = '',
}: {
  product: Product;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (product.image && !failed) {
    return (
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-contain ${className}`}
      />
    );
  }

  return (
    <div
      className="w-full h-full flex items-center justify-center text-slate-400"
      aria-label={product.name}
    >
      <Package className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
    </div>
  );
}

export function BundlesAndProofSection({
  bundles,
  onAddBundle,
  onSelectProduct,
}: BundlesAndProofSectionProps) {
  const [addedBundleId, setAddedBundleId] = useState<string | null>(null);

  const handleAdd = (bundle: Bundle) => {
    onAddBundle(bundle);
    setAddedBundleId(bundle.id);
    window.setTimeout(() => {
      setAddedBundleId((prev) => (prev === bundle.id ? null : prev));
    }, 1800);
  };

  return (
    <section
      id="bundles"
      className="py-14 lg:py-16 bg-white dark:bg-[#0F1520] border-y border-slate-200 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[var(--brand-ink)] mb-2">
            بوكسات التوفير المجمعة
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            باقات التسالي والضيافة في سلة واحدة أوفر
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
            جمعنا لك أكثر منتجات الشوكولاتة والبسكويت والمكسرات طلباً في باقات جاهزة بخصم إضافي عن الشراء المنفرد.
          </p>
        </div>

        {bundles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bundles.map((bundle) => {
              const savings = Math.max(0, bundle.originalPrice - bundle.price);
              const justAdded = addedBundleId === bundle.id;
              const bundleItems = bundle.items ?? [];

              return (
                <article
                  key={bundle.id}
                  className="bg-[#F4F6F9] dark:bg-[#161F2E] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF1F4] dark:bg-[#1B2536] p-3">
                      {bundleItems.length > 0 ? (
                        <div className="grid grid-cols-2 grid-rows-2 gap-2.5 w-full h-full">
                          {bundleItems.slice(0, 4).map((entry, idx) => {
                            const spanTwoRows =
                              bundleItems.length === 3 && idx === 0;
                            return (
                              <button
                                key={`${entry.product.id}-${idx}`}
                                type="button"
                                onClick={() => onSelectProduct?.(entry.product)}
                                title={entry.product.name}
                                className={`relative bg-white rounded-xl border border-slate-200/80 dark:border-white/10 p-2 flex items-center justify-center overflow-hidden hover:border-[var(--brand)] transition-colors cursor-pointer ${
                                  spanTwoRows ? 'row-span-2' : ''
                                }`}
                              >
                                <BundleProductThumb
                                  product={entry.product}
                                  className="w-full h-full"
                                />
                                <span className="absolute top-1.5 left-1.5 bg-slate-900/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums">
                                  ×{entry.quantity}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <img
                          src={bundle.image}
                          alt={bundle.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover rounded-xl"
                        />
                      )}
                    </div>

                    <div className="p-6">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 tabular-nums">
                        {bundle.itemCount} عبوات مختارة · وفر{' '}
                        {formatCurrency(savings)}
                      </p>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                        {bundle.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                        {bundle.subtitle}
                      </p>

                      {bundleItems.length > 0 ? (
                        <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-white/10">
                          {bundleItems.map((entry, idx) => (
                            <li
                              key={`${entry.product.id}-${idx}`}
                              className="flex items-center gap-2.5"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectProduct?.(entry.product)}
                                aria-label={`معاينة ${entry.product.name}`}
                                className="w-10 h-10 rounded-lg bg-white border border-slate-200 dark:border-white/10 p-1 shrink-0 overflow-hidden cursor-pointer hover:border-[var(--brand)] transition-colors"
                              >
                                <BundleProductThumb
                                  product={entry.product}
                                  className="w-full h-full"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectProduct?.(entry.product)}
                                className="flex-1 min-w-0 text-right font-medium text-slate-800 dark:text-slate-200 hover:text-[var(--brand-ink)] transition-colors line-clamp-1 cursor-pointer"
                              >
                                {entry.product.name}
                              </button>
                              <span className="text-[11px] font-bold text-[var(--brand-ink)] tabular-nums shrink-0">
                                ×{entry.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-white/10">
                          {bundle.itemsSummary.map((line) => (
                            <li key={line} className="flex items-start gap-2">
                              <span
                                className="text-[var(--brand-ink)] font-bold"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(bundle.price)}
                      </span>
                      <span className="block text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
                        بدلاً من {formatCurrency(bundle.originalPrice)}
                      </span>
                      {savings > 0 && (
                        <SavingsBadge amount={savings} className="mt-1.5" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(bundle)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        justAdded
                          ? 'bg-[var(--hero-bg)] dark:bg-[var(--hero-cta)] dark:text-[var(--hero-cta-ink)] text-white'
                          : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>تمت الإضافة</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>أضف البوكس</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Claim-to-Proof Adjacency: Customer Outcomes */}
        <div className="mt-14 pt-12 border-t border-slate-200 dark:border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              آراء عملاء هايبر ون
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تجارب حقيقية لطلبات أسبوعية ومجدولة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="p-6 bg-[#F4F6F9] dark:bg-[#161F2E] border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  «{item.quote}»
                </p>
                <footer className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200 dark:border-white/10">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{item.location}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
