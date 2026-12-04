import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Minus,
  Package,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import {
  QUICK_SEARCH_SUGGESTIONS,
  searchAndRankProducts,
} from '../utils/searchProducts';

interface SearchBarWithResultsProps {
  products: Product[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSubmitSearch: () => void;
  onSelectProduct: (product: Product) => void;
  getProductQuantity: (productId: string) => number;
  onAddToCart: (product: Product) => void;
  onUpdateProductQuantity: (productId: string, delta: number) => void;
  placeholder?: string;
  ariaLabel?: string;
  variant?: 'hero' | 'categories';
  className?: string;
}

function SearchThumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);

  if (product.image && !failed) {
    return (
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center text-slate-400">
      <Package className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
    </div>
  );
}

export function SearchBarWithResults({
  products,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  onSelectProduct,
  getProductQuantity,
  onAddToCart,
  onUpdateProductQuantity,
  placeholder = 'ابحث عن شوكولاتة، بسكويت، مكسرات أو بالباركود...',
  ariaLabel = 'ابحث في منتجات هايبر ون',
  variant = 'hero',
  className = '',
}: SearchBarWithResultsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { matches, totalCount } = useMemo(
    () => searchAndRankProducts(products, searchQuery, 8),
    [products, searchQuery]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    onSubmitSearch();
  };

  const handleQuickChip = (term: string) => {
    onSearchChange(term);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const trimmedQuery = searchQuery.trim();

  return (
    <div ref={containerRef} className={`relative z-30 ${className}`}>
      <form onSubmit={handleSubmit}>
        <div
          className={`relative flex items-center rounded-full px-3.5 transition-shadow ${
            variant === 'hero'
              ? 'bg-white shadow-sm h-10 sm:h-11 border border-white/70 focus-within:ring-2 focus-within:ring-white/80'
              : 'bg-white dark:bg-[#111827] shadow-xs h-11 sm:h-12 border border-slate-200 dark:border-white/15 focus-within:border-[#3474F4]'
          }`}
        >
          <Search
            className="w-4 h-4 text-slate-400 shrink-0 ml-2"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={placeholder}
            aria-label={ariaLabel}
            aria-expanded={isOpen}
            className={`flex-1 bg-transparent text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none ${
              variant === 'hero'
                ? 'text-slate-900'
                : 'text-slate-900 dark:text-white'
            }`}
          />

          <div className="flex items-center gap-1.5 shrink-0">
            {trimmedQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  inputRef.current?.focus();
                }}
                aria-label="مسح البحث"
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="submit"
              aria-label="تنفيذ البحث"
              className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-[#3474F4] hover:bg-[#1B4FE0] text-white text-[11px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>بحث</span>
            </button>
          </div>
        </div>
      </form>

      {/* Instant Search Results & Quick Suggestions Dropdown */}
      {isOpen && (
        <div
          role="region"
          aria-label="نتائج البحث السريع"
          className="absolute top-full inset-x-0 mt-2 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100"
        >
          {trimmedQuery === '' ? (
            <div className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 mb-2.5">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#3474F4]"
                  aria-hidden="true"
                />
                <span>بحث سريع في الكتالوج ({formatPriceNumber(products.length)} منتج)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleQuickChip(term)}
                    className="px-3 py-1.5 rounded-full bg-[#F4F6F9] dark:bg-[#161F2E] hover:bg-sky-50 dark:hover:bg-[var(--brand-soft)] border border-slate-200 dark:border-white/10 hover:border-[#3474F4] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="px-4 py-2.5 bg-[#F4F6F9] dark:bg-[#0F1520] border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  {totalCount > 0
                    ? `تم العثور على ${formatPriceNumber(totalCount)} منتج`
                    : 'لا توجد نتائج مطابقة'}
                </span>

                {totalCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onSubmitSearch();
                    }}
                    className="inline-flex items-center gap-1 font-bold text-[#1B4FE0] dark:text-[#60A5FA] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <span>عرض كل النتائج</span>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {matches.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
                    لم نجد منتجات مطابقة لـ «{trimmedQuery}»
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    جرّب البحث بكلمة أقصر أو برقم الباركود.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      inputRef.current?.focus();
                    }}
                    className="px-4 py-1.5 rounded-full bg-[#F4F6F9] dark:bg-[#161F2E] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#3474F4] cursor-pointer"
                  >
                    مسح البحث
                  </button>
                </div>
              ) : (
                <ul className="max-h-[340px] overflow-y-auto divide-y divide-slate-100 dark:divide-white/10">
                  {matches.map((product) => {
                    const qty = getProductQuantity(product.id);
                    const hasDiscount =
                      product.originalPrice !== undefined &&
                      product.originalPrice > product.price;

                    return (
                      <li
                        key={product.id}
                        className="px-3.5 py-2.5 hover:bg-[#F8FAFC] dark:hover:bg-white/5 transition-colors flex items-center gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onSelectProduct(product);
                          }}
                          className="flex-1 min-w-0 flex items-center gap-3 text-right cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 dark:border-white/10 p-1 shrink-0 overflow-hidden">
                            <SearchThumb product={product} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                              {product.name}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">
                                {product.categoryLabel} · {product.unit}
                              </span>
                            </div>
                          </div>

                          <div className="text-left shrink-0">
                            <span className="text-xs sm:text-sm font-bold text-[#1455AC] dark:text-[#60A5FA] tabular-nums block">
                              {formatPriceNumber(product.price)} ر.ي
                            </span>
                            {hasDiscount && product.originalPrice && (
                              <span className="text-[10px] text-slate-400 line-through tabular-nums block">
                                {formatPriceNumber(product.originalPrice)} ر.ي
                              </span>
                            )}
                          </div>
                        </button>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToCart(product);
                            }}
                            aria-label={`إضافة ${product.name} إلى السلة`}
                            className="w-8 h-8 rounded-lg bg-[#3474F4] hover:bg-[#1B4FE0] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 bg-[#3474F4] text-white rounded-lg p-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateProductQuantity(product.id, 1);
                              }}
                              aria-label={`زيادة كمية ${product.name}`}
                              className="w-6 h-6 rounded-md hover:bg-white/15 flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="text-xs font-bold tabular-nums min-w-[16px] text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateProductQuantity(product.id, -1);
                              }}
                              aria-label={`إنقاص كمية ${product.name}`}
                              className="w-6 h-6 rounded-md hover:bg-white/15 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
