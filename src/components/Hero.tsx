import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  Flame,
  MapPin,
  Truck,
} from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD,
  HERO_IMAGE,
  SERVICE_NEIGHBORHOODS,
} from '../data/catalog';
import { Product } from '../types';
import { formatCurrency, formatPriceNumber } from '../utils/formatPrice';
import { PWAInstallButton } from './PWAInstallButton';
import { SearchBarWithResults } from './SearchBarWithResults';

interface HeroProps {
  products: Product[];
  totalProductCount: number;
  selectedNeighborhood: string;
  onNeighborhoodChange: (neighborhood: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSubmitSearch: () => void;
  onSelectProduct: (product: Product) => void;
  getProductQuantity: (productId: string) => number;
  onAddToCart: (product: Product) => void;
  onUpdateProductQuantity: (productId: string, delta: number) => void;
  cartTotal: number;
  onOpenCart: () => void;
  onBrowseDeals: () => void;
}

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  onAction: () => void;
  hasFlame?: boolean;
}

export function Hero({
  products,
  totalProductCount,
  selectedNeighborhood,
  onNeighborhoodChange,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  onSelectProduct,
  getProductQuantity,
  onAddToCart,
  onUpdateProductQuantity,
  cartTotal,
  onOpenCart,
  onBrowseDeals,
}: HeroProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const slides: HeroSlide[] = [
    {
      id: 'recipes-slide',
      title: 'وصفات وطبخات هايبر ون',
      subtitle: 'كل الطبخات ومكوناتها في قسم واحد وبأسعار الجملة',
      ctaLabel: 'شوف كل الوصفات',
      hasFlame: true,
      onAction: () => scrollToSection('recipes'),
    },
    {
      id: 'deals-slide',
      title: 'عروض التوفير والأسعار المخفضة',
      subtitle: `أكثر من ${
        totalProductCount > 0 ? formatPriceNumber(totalProductCount) : '1,200'
      } منتج بالباركود وتوفير مباشر بالريال اليمني`,
      ctaLabel: 'تصفح عروض الجملة',
      onAction: () => {
        onBrowseDeals();
        scrollToSection('catalog');
      },
    },
    {
      id: 'bundles-slide',
      title: 'بوكسات الضيافة والتسالي',
      subtitle: 'باقات عائلية مجمعة بخصم إضافي عن الشراء المنفرد',
      ctaLabel: 'عرض البوكسات',
      onAction: () => scrollToSection('bundles'),
    },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = slides[activeSlide] ?? slides[0];
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartTotal);
  const qualifiesFree = cartTotal >= FREE_DELIVERY_THRESHOLD;

  return (
    <section id="top" className="relative z-20 pb-3 sm:pb-4">
      {/* Vibrant Royal Blue Gradient Banner Matching Reference UI */}
      <div
        className="text-white rounded-b-[24px] sm:rounded-b-[32px] shadow-md transition-colors duration-200"
        style={{
          background:
            'linear-gradient(180deg, #1B4FE0 0%, #3474F4 58%, #5CA6FF 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-3 sm:pt-4 sm:pb-3.5">
          {/* Top Row: Brand Wordmark & Logo (Right) + Scheduled Delivery & City Selector (Left) */}
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg"
                alt="شعار هايبر ون"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-white/30 shadow-xs shrink-0"
              />
              <span className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
                هايبر ون
              </span>
            </div>

            <div className="flex flex-col items-end gap-1 shrink-0">
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                <PWAInstallButton />
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 border border-dashed border-white/40 text-[11px] font-semibold text-white whitespace-nowrap">
                  <CalendarClock
                    className="w-3 h-3 text-white shrink-0"
                    aria-hidden="true"
                  />
                  <span>توصيل مجدول</span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-white/95">
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                <label htmlFor="hero-neighborhood" className="sr-only">
                  اختر منطقة التوصيل
                </label>
                <select
                  id="hero-neighborhood"
                  value={selectedNeighborhood}
                  onChange={(e) => onNeighborhoodChange(e.target.value)}
                  className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                >
                  {SERVICE_NEIGHBORHOODS.map((area) => (
                    <option
                      key={area}
                      value={area}
                      className="bg-slate-900 text-white"
                    >
                      {area}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Full-Width Live Search Bar with Instant Results */}
          <SearchBarWithResults
            products={products}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            onSubmitSearch={onSubmitSearch}
            onSelectProduct={onSelectProduct}
            getProductQuantity={getProductQuantity}
            onAddToCart={onAddToCart}
            onUpdateProductQuantity={onUpdateProductQuantity}
            variant="hero"
            className="mb-3 sm:mb-3.5"
          />

          {/* Compact Side-by-Side Feature Banner Inside Blue Gradient */}
          <div className="grid grid-cols-12 gap-3 sm:gap-5 items-center">
            <div className="col-span-7 flex flex-col items-start text-right">
              <h1 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug mb-1">
                {currentSlide.title}
              </h1>

              <p className="text-[11px] sm:text-sm text-white/90 font-medium mb-2.5 sm:mb-3 flex items-center gap-1 leading-snug line-clamp-2">
                {currentSlide.hasFlame && (
                  <Flame
                    className="w-3.5 h-3.5 text-amber-300 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{currentSlide.subtitle}</span>
              </p>

              <button
                type="button"
                onClick={currentSlide.onAction}
                className="inline-flex items-center gap-1.5 bg-[#0B4F9E] hover:bg-[#083D7C] text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="col-span-5">
              <div className="w-full h-24 sm:h-32 md:h-36 rounded-xl sm:rounded-2xl overflow-hidden bg-white/15 border border-white/25 shadow-md">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="سلة مقاضي ومنتجات مختارة من هايبر ون"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-3 text-center text-white/90 text-xs font-semibold">
                    مقاضي هايبر ون
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Carousel Dots */}
          <div
            className="flex items-center justify-center gap-1.5 mt-2.5 sm:mt-3"
            role="tablist"
            aria-label="شرائح العروض"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={slide.title}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'w-6 bg-slate-900/75'
                      : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Free Delivery Banner Strip Matching Reference UI */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2.5 sm:mt-3">
        <button
          type="button"
          onClick={onOpenCart}
          className="w-full bg-white dark:bg-[#111827] hover:bg-rose-50/40 dark:hover:bg-[#161F2E] border border-rose-100 dark:border-white/10 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 shadow-xs transition-colors cursor-pointer text-right"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-100 dark:border-rose-500/20 flex items-center justify-center text-rose-500 shrink-0">
              <Truck className="w-5 h-5" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {qualifiesFree
                    ? 'حصلت على توصيلك المجاني!'
                    : 'احصل على توصيلك المجاني!'}
                </span>
                <span className="bg-rose-500 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md">
                  مجاني
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate">
                {qualifiesFree
                  ? 'مُفعّل تلقائياً — طلبك مؤهل للتوصيل المجاني'
                  : cartTotal > 0
                  ? `أضف بقيمة ${formatCurrency(remainingForFree)} ليُفعل تلقائياً`
                  : `يُفعل تلقائياً للطلبات فوق ${formatCurrency(
                      FREE_DELIVERY_THRESHOLD
                    )}`}
              </p>
            </div>
          </div>

          <ChevronLeft
            className="w-4 h-4 text-slate-400 shrink-0"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
