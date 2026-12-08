import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flame,
  Image as ImageIcon,
  MapPin,
  Pause,
  Play,
  ShoppingCart,
  Smartphone,
  Store,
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
  onOpenExport: () => void;
  onOpenSulimanConnect: () => void;
  onOpenTawfeerExport: () => void;
  onOpenTawfeerConnect: () => void;
  onOpenQeuConnect: () => void;
  onOpenTaibahConnect: () => void;
  onOpenYemenMarkets: () => void;
  onOpenSupermarketOffers?: () => void;
  onBrowseDeals: () => void;
  isLoadingOffers?: boolean;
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
  onOpenExport,
  onOpenSulimanConnect,
  onOpenTawfeerExport,
  onOpenTawfeerConnect,
  onOpenQeuConnect,
  onOpenTaibahConnect,
  onOpenYemenMarkets,
  onOpenSupermarketOffers,
  onBrowseDeals,
  isLoadingOffers = false,
}: HeroProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);
  const [isOffersPaused, setIsOffersPaused] = useState(false);

  const supermarketOffers = useMemo(
    () =>
      products.filter(
        (p) => p.sourceSite === 'yemenoffers' || p.moduleKey === 'yemenoffers'
      ),
    [products]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const slides: HeroSlide[] = [
    {
      id: 'suliman-copy-slide',
      title: 'أصناف سليمان بلس وتوفير هايبر',
      subtitle: `تم نسخ ${
        totalProductCount > 0 ? formatPriceNumber(totalProductCount) : '9,359'
      } صنف بالوصف والسعر والباركود وروابط الصور والمنتجات`,
      ctaLabel: 'نسخ وتصدير الكل (Excel)',
      hasFlame: true,
      onAction: onOpenExport,
    },
    {
      id: 'tawfeer-copy-slide',
      title: 'توفير هايبر (tawfeerhyper.com)',
      subtitle: 'تصفح وتصدير أصناف توفير هايبر مع الباركود والأسعار وروابط المنتجات',
      ctaLabel: 'فتح أصناف توفير هايبر',
      hasFlame: true,
      onAction: onOpenTawfeerExport,
    },
    {
      id: 'deals-slide',
      title: 'أقسام هايبر ومول ومذاق في مكان واحد',
      subtitle: 'تصفح أصناف السوبرماركت، المتاجر، والمطاعم بالريال اليمني',
      ctaLabel: 'تصفح الأصناف المنسوخة',
      onAction: () => {
        onBrowseDeals();
        scrollToSection('catalog');
      },
    },
    {
      id: 'recipes-slide',
      title: 'وصفات وطبخات سريعة التحضير',
      subtitle: 'كل الطبخات ومكوناتها من كتالوج سليمان بلس بضغطة زر',
      ctaLabel: 'شوف كل الوصفات',
      onAction: () => scrollToSection('recipes'),
    },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (supermarketOffers.length <= 1 || isOffersPaused) return;
    const timer = window.setInterval(() => {
      setActiveOfferIdx((prev) => (prev + 1) % supermarketOffers.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [supermarketOffers.length, isOffersPaused]);

  const safeOfferIdx =
    supermarketOffers.length > 0 ? activeOfferIdx % supermarketOffers.length : 0;
  const currentOffer = supermarketOffers[safeOfferIdx];

  const rotatedOffers = useMemo(() => {
    if (supermarketOffers.length === 0) return [];
    return [
      ...supermarketOffers.slice(safeOfferIdx),
      ...supermarketOffers.slice(0, safeOfferIdx),
    ];
  }, [supermarketOffers, safeOfferIdx]);

  const currentSlide = slides[activeSlide] ?? slides[0];
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartTotal);
  const qualifiesFree = cartTotal >= FREE_DELIVERY_THRESHOLD;

  const handlePrevOffer = () => {
    if (supermarketOffers.length === 0) return;
    setActiveOfferIdx(
      (prev) => (prev - 1 + supermarketOffers.length) % supermarketOffers.length
    );
  };

  const handleNextOffer = () => {
    if (supermarketOffers.length === 0) return;
    setActiveOfferIdx((prev) => (prev + 1) % supermarketOffers.length);
  };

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
                سليمان بلس · كتالوج الأصناف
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

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={currentSlide.onAction}
                  className="inline-flex items-center gap-1.5 bg-[#0B4F9E] hover:bg-[#083D7C] text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenSulimanConnect}
                  className="inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>بوابة سليمان بلس · sulimanplus.com</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTawfeerExport}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>توفير هايبر · tawfeerhyper.com</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTawfeerConnect}
                  className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>بوابة تطبيق التوفير هايبر</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenQeuConnect}
                  className="inline-flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>كيو · qeu.app</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTaibahConnect}
                  className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>طيبة · taibah-hm.com</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenYemenMarkets}
                  className="inline-flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>+5 هايبرات ومتاجر اليمن (سمسم · ماندرين · يمنيفاي)</span>
                </button>
              </div>
            </div>

            {/* Right Column: Auto-Rotating Live Supermarket Offer Flyer Showcase */}
            <div
              className="col-span-5"
              onMouseEnter={() => setIsOffersPaused(true)}
              onMouseLeave={() => setIsOffersPaused(false)}
            >
              {currentOffer && currentOffer.image && /^https?:\/\//i.test(currentOffer.image) ? (
                <div className="relative w-full h-32 sm:h-40 md:h-44 rounded-xl sm:rounded-2xl overflow-hidden bg-slate-900 border border-white/30 shadow-lg group">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(currentOffer)}
                    className="block w-full h-full text-right cursor-pointer"
                    aria-label={`عرض تفاصيل ${currentOffer.name}`}
                  >
                    <img
                      key={currentOffer.id}
                      src={currentOffer.image}
                      alt={currentOffer.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

                    <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-1">
                      <span className="px-2 py-0.5 rounded-md bg-orange-600/95 text-white text-[10px] sm:text-[11px] font-bold shadow-xs truncate">
                        {currentOffer.storeName?.replace(' · yemenoffers.online', '')}
                      </span>
                      {currentOffer.galleryImages && currentOffer.galleryImages.length > 1 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold tabular-nums shrink-0">
                          <ImageIcon className="w-3 h-3" aria-hidden="true" />
                          <span>{currentOffer.galleryImages.length}</span>
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-2 right-2 left-2 text-right">
                      <p className="text-[11px] sm:text-xs font-bold text-white line-clamp-1">
                        {currentOffer.name}
                      </p>
                      {currentOffer.offerPageItems &&
                      currentOffer.offerPageItems.length > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {currentOffer.offerPageItems
                            .slice(0, 2)
                            .map((item, i) => (
                              <span
                                key={`${currentOffer.id}-hero-it-${i}`}
                                className="px-1.5 py-0.5 rounded bg-black/75 text-amber-200 text-[9px] font-semibold line-clamp-1 max-w-full"
                              >
                                ص{item.pageNumber}: {item.productName}
                                {item.offerPrice > 0
                                  ? ` (${formatPriceNumber(item.offerPrice)} ر.ي)`
                                  : ''}
                              </span>
                            ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-amber-200 line-clamp-1 mt-0.5">
                          {currentOffer.description}
                        </p>
                      )}
                    </div>
                  </button>

                  {supermarketOffers.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevOffer}
                        aria-label="العرض السابق"
                        className="absolute top-1/2 -translate-y-1/2 right-1.5 w-6 h-6 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextOffer}
                        aria-label="العرض التالي"
                        className="absolute top-1/2 -translate-y-1/2 left-1.5 w-6 h-6 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              ) : (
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
              )}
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

      {/* Live Auto-Rotating Hypermarket Supermarket Offers Strip at Top of Page */}
      {rotatedOffers.length === 0 && isLoadingOffers ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2.5 sm:mt-3">
          <div className="bg-white dark:bg-[#111827] border border-orange-200/80 dark:border-orange-500/25 rounded-2xl p-3 sm:p-3.5 shadow-xs">
            <div className="h-5 w-48 bg-slate-100 dark:bg-white/10 rounded animate-pulse mb-3" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] rounded-xl bg-slate-100 dark:bg-white/10 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      ) : rotatedOffers.length > 0 ? (
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2.5 sm:mt-3"
          onMouseEnter={() => setIsOffersPaused(true)}
          onMouseLeave={() => setIsOffersPaused(false)}
          onFocusCapture={() => setIsOffersPaused(true)}
          onBlurCapture={() => setIsOffersPaused(false)}
        >
          <div className="bg-white dark:bg-[#111827] border border-orange-200/80 dark:border-orange-500/25 rounded-2xl p-3 sm:p-3.5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-orange-600 text-white flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      عروض الهايبرات · سوبرماركت فقط
                    </h2>
                    <span className="px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px] font-bold tabular-nums">
                      {safeOfferIdx + 1} / {supermarketOffers.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    تدور عروض السوبرماركت تلقائياً — اضغط على أي عرض لتصفح كل الصفحات
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={handlePrevOffer}
                  aria-label="تدوير للعرض السابق"
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOffersPaused((p) => !p)}
                  aria-label={isOffersPaused ? 'تشغيل التدوير التلقائي' : 'إيقاف التدوير مؤقتاً'}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  {isOffersPaused ? (
                    <Play className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Pause className="w-3 h-3" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNextOffer}
                  aria-label="تدوير للعرض التالي"
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                {onOpenSupermarketOffers && (
                  <button
                    type="button"
                    onClick={onOpenSupermarketOffers}
                    className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    عرض الكل
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {rotatedOffers.map((offer, idx) => {
                const isLead = idx === 0;
                const cleanStore =
                  offer.storeName?.replace(' · yemenoffers.online', '') ??
                  'سوبرماركت';
                const hasImg = offer.image && /^https?:\/\//i.test(offer.image);
                const pageCount = offer.galleryImages?.length ?? 1;
                const writtenItems = offer.offerPageItems ?? [];

                return (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => onSelectProduct(offer)}
                    className={`group text-right rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer flex flex-col ${
                      isLead
                        ? 'border-orange-500 ring-2 ring-orange-500/25 bg-orange-50/40 dark:bg-orange-500/10 shadow-sm'
                        : 'border-slate-200 dark:border-white/10 bg-[#F4F6F9] dark:bg-[#0F1520] hover:border-orange-300'
                    }`}
                  >
                    <div className="relative w-full aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {hasImg ? (
                        <img
                          src={offer.image}
                          alt={offer.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                          {cleanStore}
                        </div>
                      )}
                      <span
                        className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold text-white shadow-xs ${
                          isLead ? 'bg-orange-600' : 'bg-slate-900/80'
                        }`}
                      >
                        {cleanStore}
                      </span>
                      {pageCount > 1 && (
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9px] font-bold tabular-nums">
                          {pageCount} صفحات
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                          {offer.name.split(' — ')[0]}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                          {offer.description}
                        </p>
                      </div>

                      <div className="pt-1.5 border-t border-slate-200/70 dark:border-white/10">
                        {writtenItems.length > 0 ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                              <span className="inline-flex items-center gap-1">
                                <FileText className="w-3 h-3" aria-hidden="true" />
                                <span>الأصناف المكتوبة ({writtenItems.length})</span>
                              </span>
                            </div>
                            <ul className="space-y-0.5 text-[10px] text-slate-700 dark:text-slate-200">
                              {writtenItems.slice(0, 3).map((it, itemIdx) => (
                                <li
                                  key={`${offer.id}-w-${itemIdx}`}
                                  className="flex items-center justify-between gap-1.5"
                                >
                                  <span className="truncate">
                                    • ص{it.pageNumber}: {it.productName}
                                  </span>
                                  {it.offerPrice > 0 ? (
                                    <span className="shrink-0 font-bold text-orange-700 dark:text-orange-300 tabular-nums">
                                      {formatPriceNumber(it.offerPrice)}
                                    </span>
                                  ) : it.note ? (
                                    <span className="shrink-0 text-[9px] text-emerald-700 dark:text-emerald-300 truncate max-w-[70px]">
                                      {it.note}
                                    </span>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                            <span>
                              {offer.highlights?.[2]?.replace(
                                'تاريخ الانتهاء: ',
                                'حتى '
                              ) ?? offer.unit}
                            </span>
                            <span className="text-[9px] font-semibold text-orange-600 dark:text-orange-400">
                              عرض الصفحات ←
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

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
