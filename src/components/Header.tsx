import { useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { FREE_DELIVERY_THRESHOLD } from '../data/catalog';
import { formatPriceNumber } from '../utils/formatPrice';

interface HeaderProps {
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onGoHome: () => void;
  onGoCategories: () => void;
  onGoSection: (sectionId: string) => void;
}

export function Header({
  cartCount,
  cartTotal,
  onOpenCart,
  onGoHome,
  onGoCategories,
  onGoSection,
}: HeaderProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  return (
    <>
      {/* Slim Dismissible Top Strip (<= 40px, scrolls naturally) */}
      {!bannerDismissed && (
        <div className="bg-[var(--hero-bg)] text-slate-200 border-b border-white/10 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-xs">
            <p className="truncate">
              توصيل مجاني للطلبات فوق{' '}
              <span className="font-bold text-[var(--hero-accent)] tabular-nums">
                {formatPriceNumber(FREE_DELIVERY_THRESHOLD)} ر.ي
              </span>
              <span className="mx-2 text-white/30" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline">
                استخدم كود{' '}
                <span className="font-mono font-semibold text-white">Q15</span>{' '}
                لخصم 15% على سلتك
              </span>
            </p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="إخفاء الشريط العلوي"
              className="p-1 text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar */}
      <header className="relative md:sticky md:top-0 z-40 bg-white/90 dark:bg-[#0F1520]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark with attached logo */}
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand)]"
          >
            <img
              src="/assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg"
              alt="شعار هايبر ون"
              className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
            />
            <span>هايبر ون</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-[var(--brand-ink)] hover:underline underline-offset-8 decoration-[var(--brand)]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={onGoCategories}
              className="hover:text-[var(--brand-ink)] hover:underline underline-offset-8 decoration-[var(--brand)]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              الأقسام
            </button>
            <button
              type="button"
              onClick={() => onGoSection('bundles')}
              className="hover:text-[var(--brand-ink)] hover:underline underline-offset-8 decoration-[var(--brand)]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              بوكسات التوفير
            </button>
            <button
              type="button"
              onClick={() => onGoSection('recipes')}
              className="hover:text-[var(--brand-ink)] hover:underline underline-offset-8 decoration-[var(--brand)]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              الطبخات
            </button>
            <button
              type="button"
              onClick={() => onGoSection('tracking')}
              className="hover:text-[var(--brand-ink)] hover:underline underline-offset-8 decoration-[var(--brand)]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              تتبع الطلب
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>السلة</span>
              {cartCount > 0 && cartTotal > 0 && (
                <span className="hidden sm:inline text-xs font-medium text-white/90 tabular-nums border-r border-white/25 pr-2">
                  {formatPriceNumber(cartTotal)} ر.ي
                </span>
              )}
              <span className="tabular-nums bg-black/20 px-2 py-0.5 rounded-md text-xs">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
