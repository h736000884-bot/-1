import { useEffect, useMemo, useState } from 'react';
import {
  Barcode,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AccentColor,
  CategoryId,
  CollectionTab,
  Product,
  SortOption,
} from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';
import { SavingsBadge } from './SavingsBadge';

interface CatalogSectionProps {
  products: Product[];
  totalCatalogCount: number;
  categoryCounts: Record<CategoryId, number>;
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  activeCategory: CategoryId;
  onCategoryChange: (cat: CategoryId) => void;
  activeCollection: CollectionTab;
  onCollectionChange: (col: CollectionTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  minPrice: string;
  maxPrice: string;
  onPriceRangeChange: (min: string, max: string) => void;
  onlyWithImages: boolean;
  onOnlyWithImagesChange: (val: boolean) => void;
  onResetFilters: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  accentColor: AccentColor;
  onAccentColorChange: (color: AccentColor) => void;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  getProductQuantity: (productId: string) => number;
  onAddToCart: (product: Product) => void;
  onUpdateProductQuantity: (productId: string, delta: number) => void;
  onSelectProduct: (product: Product) => void;
}

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'كل المنتجات' },
  { id: 'deals', label: 'عروض الجملة والتوفير' },
  { id: 'chocolates', label: 'شوكولاتة وكاكاو' },
  { id: 'biscuits', label: 'بسكويت وكيك' },
  { id: 'chips', label: 'بطاطس ومقرمشات' },
  { id: 'nuts', label: 'مكسرات ومجففات' },
  { id: 'candy', label: 'حلويات وعلكة' },
  { id: 'favorites', label: 'قائمتي المفضلة' },
];

const COLLECTIONS: { id: CollectionTab; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'featured', label: 'منتجات مميزة' },
  { id: 'best-selling', label: 'الأكثر مبيعاً' },
  { id: 'latest', label: 'أحدث المنتجات' },
  { id: 'top-rated', label: 'الأعلى تقييماً' },
];

const ACCENT_OPTIONS: { id: AccentColor; label: string; swatch: string }[] = [
  { id: 'blue', label: 'أزرق ملكي', swatch: '#1455AC' },
  { id: 'red', label: 'أحمر العروض', swatch: '#C81E1E' },
  { id: 'emerald', label: 'أخضر زمردي', swatch: '#007D53' },
  { id: 'violet', label: 'بنفسجي عصري', swatch: '#6D28D9' },
];

const PAGE_SIZE = 24;

function buildPaginationItems(
  currentPage: number,
  totalPages: number
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) items.push('ellipsis');
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < totalPages - 1) items.push('ellipsis');

  items.push(totalPages);
  return items;
}

export function CatalogSection({
  products,
  totalCatalogCount,
  categoryCounts,
  isLoading,
  loadError,
  onRetryLoad,
  activeCategory,
  onCategoryChange,
  activeCollection,
  onCollectionChange,
  searchQuery,
  onSearchChange,
  minPrice,
  maxPrice,
  onPriceRangeChange,
  onlyWithImages,
  onOnlyWithImagesChange,
  onResetFilters,
  sortBy,
  onSortChange,
  theme,
  onThemeChange,
  accentColor,
  onAccentColorChange,
  favorites,
  onToggleFavorite,
  getProductQuantity,
  onAddToCart,
  onUpdateProductQuantity,
  onSelectProduct,
}: CatalogSectionProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeCategory,
    activeCollection,
    searchQuery,
    minPrice,
    maxPrice,
    onlyWithImages,
    sortBy,
  ]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const pageProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return products.slice(start, start + PAGE_SIZE);
  }, [currentPage, products]);

  const startItem = products.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(products.length, currentPage * PAGE_SIZE);
  const paginationItems = buildPaginationItems(currentPage, totalPages);

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeCollection !== 'all' ||
    searchQuery.trim() !== '' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    onlyWithImages;

  const handleGoToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="catalog" className="py-6 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Reference-Style Horizontal Quick Filter Bar (Filter Button + Category Chips) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 mb-7">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            aria-label="إظهار أو إخفاء فلاتر البحث"
            className="w-11 h-11 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[var(--brand)] shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>

          {[
            { id: 'all' as const, label: 'لك', icon: 'sparkles' },
            { id: 'deals' as const, label: 'عروض الجملة', icon: 'tag' },
            { id: 'recipes-jump' as const, label: 'الطبخات', icon: 'none' },
            { id: 'chocolates' as const, label: 'الشوكولاتة', icon: 'none' },
            { id: 'biscuits' as const, label: 'البسكويت والكيك', icon: 'none' },
            { id: 'chips' as const, label: 'المقرمشات', icon: 'none' },
            { id: 'nuts' as const, label: 'المكسرات', icon: 'none' },
            { id: 'candy' as const, label: 'الحلويات', icon: 'none' },
            { id: 'favorites' as const, label: 'المفضلة', icon: 'none' },
          ].map((chip) => {
            const isRecipesJump = chip.id === 'recipes-jump';
            const isActive = !isRecipesJump && activeCategory === chip.id;

            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  if (isRecipesJump) {
                    const el = document.getElementById('recipes');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onCategoryChange(chip.id);
                  }
                }}
                className={`h-11 px-4 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-sky-50/90 dark:bg-[var(--brand-soft)] border-[#4EA0FF] text-[var(--brand-ink)] shadow-xs'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                }`}
              >
                {chip.icon === 'sparkles' && (
                  <Sparkles className="w-4 h-4 text-[#3474F4]" aria-hidden="true" />
                )}
                {chip.icon === 'tag' && (
                  <Tag className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Advanced Collection, Sort & Theme Controls (shown when filter button is toggled) */}
        {mobileFiltersOpen && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Collection Tabs: Featured / Best Selling / Latest / Top Rated */}
            <div
              role="tablist"
              aria-label="قوائم المتجر"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            >
              {COLLECTIONS.map((col) => {
                const isActive = activeCollection === col.id;
                return (
                  <button
                    key={col.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => onCollectionChange(col.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[var(--brand)] text-white'
                        : 'bg-[#F4F6F9] dark:bg-[#0F1520] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {col.label}
                  </button>
                );
              })}
            </div>

            {/* Search + Sort + Color Picker + Light/Dark Switch */}
            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px] sm:w-56">
                <Search
                  className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="ابحث بالاسم أو الباركود..."
                  aria-label="ابحث في منتجات هايبر ون"
                  className="w-full h-10 pr-9 pl-8 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[var(--brand)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="مسح البحث"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="w-48 sm:w-52 shrink-0">
                <label htmlFor="catalog-sort" className="sr-only">
                  ترتيب المنتجات
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  className="w-full h-10 px-3 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[var(--brand)] cursor-pointer"
                >
                  <option value="most-ordered">
                    الأكثر طلباً (ترتيب Tawfeerhyper)
                  </option>
                  <option value="popular">الأبرز والمصور أولاً</option>
                  <option value="price-asc">الأقل سعراً</option>
                  <option value="price-desc">الأعلى سعراً</option>
                  <option value="savings">أكبر توفير وعروض</option>
                </select>
              </div>

              {/* 4-Palette Color Theme Picker */}
              <div
                role="group"
                aria-label="لون الهوية"
                className="inline-flex items-center gap-1.5 px-2.5 h-10 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl shrink-0"
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-0.5 hidden sm:inline whitespace-nowrap">
                  اللون:
                </span>
                {ACCENT_OPTIONS.map((option) => {
                  const selected = accentColor === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onAccentColorChange(option.id)}
                      title={option.label}
                      aria-label={option.label}
                      aria-pressed={selected}
                      style={{ backgroundColor: option.swatch }}
                      className={`w-5 h-5 rounded-full transition-transform cursor-pointer shrink-0 ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white ring-offset-[#F4F6F9] dark:ring-offset-[#0F1520] scale-110'
                          : 'opacity-75 hover:opacity-100 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Light / Dark Toggle */}
              <div
                role="group"
                aria-label="مظهر التطبيق"
                className="inline-flex items-center p-1 h-10 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  aria-pressed={theme === 'light'}
                  className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    theme === 'light'
                      ? 'bg-[var(--hero-bg)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>فاتح</span>
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>داكن</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
            <p className="tabular-nums">
              {isLoading
                ? 'جاري تحميل المنتجات...'
                : `عرض ${formatPriceNumber(startItem)} – ${formatPriceNumber(
                    endItem
                  )} من أصل ${formatPriceNumber(
                    products.length
                  )} منتج (إجمالي الكتالوج ${formatPriceNumber(
                    totalCatalogCount
                  )})`}
            </p>

            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-ink)] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>إعادة ضبط الفلاتر</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-lg font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إغلاق الفلاتر</span>
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Storefront Workspace: Optional Filter Sidebar + Immediate Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Right Filter Sidebar (RTL) */}
          {mobileFiltersOpen && (
            <aside
              aria-label="تصفية المنتجات"
              className="lg:col-span-3 lg:sticky lg:top-20 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden"
            >
            {/* Sidebar Section 1: Categories */}
            <div className="p-5 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
                الأقسام والتصنيفات
              </h3>
              <ul className="space-y-1">
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  const count = categoryCounts[cat.id] ?? 0;

                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => onCategoryChange(cat.id)}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--brand)] text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-[#F4F6F9] dark:hover:bg-white/5'
                        }`}
                      >
                        <span className="truncate">{cat.label}</span>
                        <span
                          className={`tabular-nums shrink-0 ${
                            isActive
                              ? 'text-white/85'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {formatPriceNumber(count)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Sidebar Section 2: Price Range Filter */}
            <div className="p-5 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
                نطاق السعر (ر.ي)
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label
                    htmlFor="min-price"
                    className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
                  >
                    من
                  </label>
                  <input
                    id="min-price"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(e) =>
                      onPriceRangeChange(e.target.value, maxPrice)
                    }
                    placeholder="0"
                    className="w-full h-9 px-2.5 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-lg text-xs font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="max-price"
                    className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
                  >
                    إلى
                  </label>
                  <input
                    id="max-price"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(e) =>
                      onPriceRangeChange(minPrice, e.target.value)
                    }
                    placeholder="50000"
                    className="w-full h-9 px-2.5 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-lg text-xs font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'الكل', min: '', max: '' },
                  { label: 'حتى 300', min: '', max: '300' },
                  { label: '300 – 1,000', min: '300', max: '1000' },
                  { label: 'فوق 1,000', min: '1000', max: '' },
                ].map((preset) => {
                  const active =
                    minPrice === preset.min && maxPrice === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onPriceRangeChange(preset.min, preset.max)
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                          : 'bg-[#F4F6F9] dark:bg-[#0F1520] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Section 3: Media / Barcode Filter */}
            <div className="p-5 space-y-3">
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyWithImages}
                  onChange={(e) => onOnlyWithImagesChange(e.target.checked)}
                  className="w-4 h-4 rounded accent-[var(--brand)] cursor-pointer"
                />
                <span>المنتجات بالصور والباركود فقط</span>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="w-full py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl hover:border-slate-300 transition-colors cursor-pointer"
                >
                  إعادة ضبط جميع الفلاتر
                </button>
              )}
            </div>
          </aside>
          )}

          {/* Main Catalog Grid Area */}
          <div className={mobileFiltersOpen ? 'lg:col-span-9' : 'lg:col-span-12'}>
            {searchQuery.trim() !== '' && (
              <div className="mb-4 px-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <Search
                    className="w-4 h-4 text-[var(--brand-ink)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    نتائج البحث عن{' '}
                    <strong className="text-slate-900 dark:text-white">
                      «{searchQuery.trim()}»
                    </strong>{' '}
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      ({formatPriceNumber(products.length)} منتج)
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="inline-flex items-center gap-1 font-bold text-[var(--brand-ink)] hover:underline cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>مسح البحث</span>
                </button>
              </div>
            )}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-slate-100 dark:bg-white/5" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-24 bg-slate-100 dark:bg-white/5 rounded" />
                      <div className="h-5 w-4/5 bg-slate-100 dark:bg-white/5 rounded" />
                      <div className="h-9 w-full bg-slate-100 dark:bg-white/5 rounded mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl p-12 text-center">
                <p className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  تعذر تحميل بيانات المنتجات
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  {loadError}
                </p>
                <button
                  type="button"
                  onClick={onRetryLoad}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl p-12 text-center">
                <p className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  {activeCategory === 'favorites'
                    ? 'قائمة مقاضيك المحفوظة فارغة حالياً'
                    : 'لم نجد منتجات مطابقة للفلاتر المختارة'}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  {activeCategory === 'favorites'
                    ? 'اضغط على أيقونة القلب بجانب أي منتج لحفظه وتكرار طلبه بسهولة.'
                    : 'جرّب تعديل نطاق السعر أو البحث بكلمة أخرى.'}
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="px-5 py-2.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  عرض جميع المنتجات
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-5 ${
                    mobileFiltersOpen
                      ? 'xl:grid-cols-3'
                      : 'md:grid-cols-3 xl:grid-cols-4'
                  }`}
                >
                  {pageProducts.map((product) => {
                    const qty = getProductQuantity(product.id);
                    const isFav = favorites.includes(product.id);
                    const savingsPercent = product.originalPrice
                      ? Math.round(
                          ((product.originalPrice - product.price) /
                            product.originalPrice) *
                            100
                        )
                      : 0;
                    const savingsAmount =
                      product.originalPrice &&
                      product.originalPrice > product.price
                        ? product.originalPrice - product.price
                        : 0;
                    const boughtYesterday =
                      product.hasRealImage &&
                      (savingsAmount > 0 || product.sourceOrder < 180)
                        ? 140 +
                          ((product.sourceOrder * 37 +
                            product.name.length * 19) %
                            840)
                        : 0;

                    return (
                      <article
                        key={product.id}
                        className="group bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:hover:border-[var(--brand-border)]"
                      >
                        <div>
                          {/* Visual Area matching reference card */}
                          <div className="relative bg-white dark:bg-[#0F1520] border-b border-slate-100 dark:border-white/10">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="block w-full text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
                              aria-label={`عرض تفاصيل ${product.name}`}
                            >
                              <ProductVisual
                                image={product.image}
                                svgMotif={product.svgMotif}
                                alt={product.name}
                                className="aspect-[4/3] w-full"
                              />
                            </button>

                            {/* Discount Ribbon Tag on Top Right when discounted */}
                            {savingsAmount > 0 && (
                              <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg shadow-xs pointer-events-none tabular-nums">
                                <Tag className="w-3 h-3" aria-hidden="true" />
                                <span>
                                  {savingsPercent > 0
                                    ? `أسطوري · -${savingsPercent}%`
                                    : 'عرض موفر'}
                                </span>
                              </span>
                            )}

                            {/* Favorite Button on Top Left */}
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(product.id)}
                              aria-label={
                                isFav
                                  ? `إزالة ${product.name} من قائمتي`
                                  : `حفظ ${product.name} في قائمتي`
                              }
                              aria-pressed={isFav}
                              className="absolute top-2 left-2 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/95 dark:bg-[#0F1520]/90 hover:bg-white dark:hover:bg-[#0F1520] border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                                  isFav
                                    ? 'fill-rose-600 text-rose-600 dark:fill-rose-500 dark:text-rose-500'
                                    : ''
                                }`}
                              />
                            </button>

                            {/* Floating Quick-Add / Quantity Stepper at Bottom Left of Image */}
                            <div className="absolute bottom-2 left-2">
                              {qty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => onAddToCart(product)}
                                  aria-label={`أضف ${product.name} للسلة`}
                                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-[#111827] hover:bg-[var(--brand)] text-slate-800 dark:text-white hover:text-white border border-slate-200 dark:border-white/15 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" aria-hidden="true" />
                                </button>
                              ) : (
                                <div
                                  className="inline-flex items-center border border-[var(--brand)] rounded-xl overflow-hidden bg-white dark:bg-[#111827] shadow-sm"
                                  aria-label={`الكمية المختارة من ${product.name}`}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateProductQuantity(product.id, 1)
                                    }
                                    aria-label="زيادة الكمية"
                                    className="w-7 h-8 sm:w-8 sm:h-9 flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--brand-soft)] transition-colors cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-6 sm:w-7 text-center text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateProductQuantity(product.id, -1)
                                    }
                                    aria-label="إنقاص الكمية"
                                    className="w-7 h-8 sm:w-8 sm:h-9 flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--brand-soft)] transition-colors cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Product Info */}
                          <div className="p-3 sm:p-4 pb-1.5">
                            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mb-1">
                              <span className="truncate">{product.categoryLabel}</span>
                              <ChevronLeft
                                className="w-3 h-3 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="text-right w-full cursor-pointer group-hover:text-[var(--brand-ink)] transition-colors"
                            >
                              <h3 className="text-xs sm:text-sm md:text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                                {product.name}
                              </h3>
                            </button>

                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {product.unit}
                            </p>
                          </div>
                        </div>

                        {/* Price + Savings Badge + Daily Demand + Barcode Footer */}
                        <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-1 space-y-1.5">
                          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                            <span
                              className={`text-sm sm:text-lg font-bold tabular-nums ${
                                savingsAmount > 0
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {formatPriceNumber(product.price)}{' '}
                              <span className="text-[11px] sm:text-xs font-medium">
                                ر.ي
                              </span>
                            </span>
                            {product.originalPrice && (
                              <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
                                {formatPriceNumber(product.originalPrice)}
                              </span>
                            )}
                          </div>

                          {savingsAmount > 0 && (
                            <SavingsBadge amount={savingsAmount} />
                          )}

                          {boughtYesterday > 0 && (
                            <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                              <TrendingUp
                                className="w-3 h-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span>اشتراه +{boughtYesterday} أمس</span>
                            </p>
                          )}

                          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                            <Barcode
                              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                              aria-hidden="true"
                            />
                            <span>الباركود:</span>
                            <span
                              className="font-mono tabular-nums text-slate-700 dark:text-slate-300 truncate"
                              dir="ltr"
                            >
                              {product.barcode ?? 'غير متوفر'}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Numbered Pagination Bar matching Tawfeerhyper.com pages 1..N */}
                {totalPages > 1 && (
                  <nav
                    aria-label="ترقيم صفحات المنتجات"
                    className="mt-10 flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      صفحة {currentPage} من {totalPages}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => handleGoToPage(currentPage - 1)}
                        className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        <span>السابق</span>
                      </button>

                      {paginationItems.map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span
                            key={`e-${idx}`}
                            className="px-2 text-xs text-slate-400"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleGoToPage(item)}
                            aria-current={item === currentPage ? 'page' : undefined}
                            className={`min-w-9 h-9 px-2.5 rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                              item === currentPage
                                ? 'bg-[var(--brand)] text-white'
                                : 'bg-[#F4F6F9] dark:bg-[#0F1520] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => handleGoToPage(currentPage + 1)}
                        className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <span>التالي</span>
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
