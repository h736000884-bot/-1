import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Barcode,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import { OfferPageItem, OfferPageSummary, Product } from '../types';
import { formatCurrency, formatPriceNumber } from '../utils/formatPrice';
import {
  analyzeOfferFlyerWithPlatform,
  FlyerAnalysisResult,
  readCachedWrittenOfferItems,
} from '../utils/yemenOffersDirect';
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
  onOfferItemsExtracted?: (
    offerId: string,
    items: OfferPageItem[],
    pageSummaries?: OfferPageSummary[]
  ) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddWithVariant,
  onOfferItemsExtracted,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<
    string | undefined
  >(undefined);
  const [quantity, setQuantity] = useState(1);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [itemsScopeTab, setItemsScopeTab] = useState<'page' | 'all'>('page');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [flyerAnalysis, setFlyerAnalysis] = useState<FlyerAnalysisResult | null>(
    null
  );
  const [flyerAnalysisError, setFlyerAnalysisError] = useState<string | null>(
    null
  );

  const validGallery = useMemo(() => {
    if (!product) return [];
    const list =
      product.galleryImages && product.galleryImages.length > 0
        ? product.galleryImages
        : product.image
        ? [product.image]
        : [];
    return list.filter((u) => /^https?:\/\//i.test(u));
  }, [product]);

  const activeImage = validGallery[activePageIndex] ?? product?.image;
  const activePageNumber = activePageIndex + 1;

  const runPageExtraction = useCallback(
    async (target: Product, forceRefresh = false) => {
      const urls = (
        target.galleryImages && target.galleryImages.length > 0
          ? target.galleryImages
          : target.image
          ? [target.image]
          : []
      ).filter((u) => /^https?:\/\//i.test(u));
      if (urls.length === 0) return;

      setIsAnalyzing(true);
      setFlyerAnalysisError(null);
      try {
        const res = await analyzeOfferFlyerWithPlatform(
          target.id,
          urls,
          forceRefresh
        );
        setFlyerAnalysis(res);
        if (onOfferItemsExtracted && res.items && res.items.length > 0) {
          onOfferItemsExtracted(target.id, res.items, res.pageSummaries);
        }
      } catch (err) {
        setFlyerAnalysisError(
          err instanceof Error
            ? err.message
            : 'تعذر قراءة صفحات العرض حالياً.'
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [onOfferItemsExtracted]
  );

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(product.variants?.[0]?.id);
    setQuantity(1);
    setCopiedField(null);
    setActivePageIndex(0);
    setItemsScopeTab('page');
    setFlyerAnalysisError(null);

    if (product.sourceSite === 'yemenoffers') {
      const cached = readCachedWrittenOfferItems(product.id);
      if (product.offerPageItems && product.offerPageItems.length > 0) {
        setFlyerAnalysis({
          ok: true,
          analyzedPages: product.galleryImages?.length ?? 1,
          totalItemsExtracted: product.offerPageItems.length,
          matchedItemsCount: product.offerPageItems.filter(
            (i) => i.platformPrice !== null && i.platformPrice !== undefined
          ).length,
          totalSavingsAmount: product.offerPageItems.reduce(
            (s, i) => s + (i.savingsAmount ?? 0),
            0
          ),
          pageSummaries: product.offerPageSummaries,
          items: product.offerPageItems,
        });
        setIsAnalyzing(false);
      } else if (cached?.items && cached.items.length > 0) {
        setFlyerAnalysis(cached);
        setIsAnalyzing(false);
      } else {
        setFlyerAnalysis(null);
        setIsAnalyzing(false);
      }
    } else {
      setFlyerAnalysis(null);
      setIsAnalyzing(false);
    }
  }, [product?.id]);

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

  const resolvedWrittenItems: OfferPageItem[] =
    flyerAnalysis?.items ?? product.offerPageItems ?? [];
  const resolvedSummaries: OfferPageSummary[] =
    flyerAnalysis?.pageSummaries ?? product.offerPageSummaries ?? [];

  const currentPageSummary = resolvedSummaries.find(
    (s) => s.pageNumber === activePageNumber
  );
  const currentPageItems = resolvedWrittenItems.filter(
    (it) => it.pageNumber === activePageNumber
  );

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 1800);
  };

  const writtenItemsCopyText =
    resolvedWrittenItems.length > 0
      ? '\nالأصناف المكتوبة حسب الصفحات:\n' +
        resolvedWrittenItems
          .map(
            (it) =>
              `- صفحة ${it.pageNumber}: ${it.productName}${
                it.size ? ` (${it.size})` : ''
              }${
                it.offerPrice > 0
                  ? ` — ${formatPriceNumber(it.offerPrice)} ر.ي`
                  : ''
              }${it.note ? ` [${it.note}]` : ''}`
          )
          .join('\n')
      : '';

  const currentPageCopyText =
    currentPageItems.length > 0
      ? `${product.name} — صفحة ${activePageNumber}${
          currentPageSummary ? ` (${currentPageSummary.pageTitle})` : ''
        }\n` +
        currentPageItems
          .map(
            (it) =>
              `- ${it.productName}${it.size ? ` (${it.size})` : ''}${
                it.offerPrice > 0
                  ? `: ${formatPriceNumber(it.offerPrice)} ر.ي`
                  : ''
              }${it.note ? ` [${it.note}]` : ''}`
          )
          .join('\n')
      : '';

  const fullFormattedCopy = [
    `الصنف: ${product.name}`,
    `الوصف: ${product.description}`,
    ...(activePrice > 0 ? [`السعر: ${activePrice} ر.ي`] : []),
    ...(product.barcode ? [`الباركود: ${product.barcode}`] : []),
    `رابط الصورة: ${activeImage ?? product.image ?? 'غير متوفر'}`,
    `رابط المنتج: ${product.sourceUrl ?? 'غير متوفر'}`,
    ...(writtenItemsCopyText ? [writtenItemsCopyText] : []),
  ].join('\n');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-white/10 max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-5 bg-white dark:bg-[#0F1520] border-b md:border-b-0 md:border-l border-slate-100 dark:border-white/10 flex flex-col">
          <div className="relative flex-1 flex flex-col">
            <ProductVisual
              image={activeImage ?? product.image}
              svgMotif={product.svgMotif}
              alt={`${product.name} - صفحة ${activePageNumber}`}
              className="w-full h-64 md:flex-1 min-h-[260px]"
            />
            {validGallery.length > 1 && (
              <div className="absolute bottom-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 pointer-events-none">
                <button
                  type="button"
                  onClick={() =>
                    setActivePageIndex(
                      (i) => (i - 1 + validGallery.length) % validGallery.length
                    )
                  }
                  aria-label="الصفحة السابقة"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center justify-center cursor-pointer shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="px-2.5 py-1 rounded-full bg-black/75 text-white text-[11px] font-bold tabular-nums shadow-sm">
                  صفحة {activePageNumber} من {validGallery.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActivePageIndex((i) => (i + 1) % validGallery.length)
                  }
                  aria-label="الصفحة التالية"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center justify-center cursor-pointer shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          {validGallery.length > 1 && (
            <div className="p-2.5 border-t border-slate-100 dark:border-white/10 bg-[#F4F6F9] dark:bg-[#0B1017]">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5 tabular-nums">
                صفحات العرض ({validGallery.length} صفحة — اختر أي صفحة لعرض أصنافها المكتوبة)
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {validGallery.map((url, idx) => {
                  const isSelected = activePageIndex === idx;
                  const pageCount = resolvedWrittenItems.filter(
                    (it) => it.pageNumber === idx + 1
                  ).length;
                  return (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setActivePageIndex(idx)}
                      aria-label={`صفحة ${idx + 1}`}
                      className={`relative w-12 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[var(--brand)] ring-2 ring-[var(--brand)]/40'
                          : 'border-slate-200 dark:border-white/15 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`${product.name} - صفحة ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/75 text-white text-[9px] font-bold tabular-nums">
                        {idx + 1}
                      </span>
                      {pageCount > 0 && (
                        <span className="absolute top-0.5 left-0.5 px-1 rounded bg-emerald-600 text-white text-[8px] font-bold tabular-nums">
                          {pageCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Contiguous Purchase & Copy Module */}
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {product.moduleName ? `${product.moduleName} · ` : ''}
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
                {product.storeName && (
                  <span className="text-xs text-[var(--brand-ink)] font-medium mr-auto">
                    {product.storeName}
                  </span>
                )}
              </div>
              {savingsAmount > 0 && (
                <SavingsBadge
                  amount={savingsAmount}
                  size="md"
                  className="mt-2"
                />
              )}
              {product.barcode && (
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
                    {product.barcode}
                  </span>
                </div>
              )}
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {product.description}
            </p>

            {/* Structured Copy Box: Item, Description, Price, Image URL, Product URL */}
            <div className="mb-4 p-3.5 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  نسخ بيانات الصنف (الوصف · السعر · رابط الصورة · رابط المنتج)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(fullFormattedCopy, 'all')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[11px] font-semibold cursor-pointer transition-colors shrink-0"
                >
                  {copiedField === 'all' ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedField === 'all' ? 'تم النسخ' : 'نسخ الكل'}</span>
                </button>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#111827] px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">
                    رابط الصورة:
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate flex-1 select-all"
                  >
                    {activeImage ?? product.image ?? 'غير متوفر'}
                  </span>
                  {(activeImage ?? product.image) && (
                    <button
                      type="button"
                      onClick={() => handleCopy((activeImage ?? product.image)!, 'image')}
                      aria-label="نسخ رابط الصورة"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-ink)] hover:underline shrink-0 cursor-pointer"
                    >
                      {copiedField === 'image' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedField === 'image' ? 'تم' : 'نسخ'}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#111827] px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">
                    رابط المنتج:
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate flex-1 select-all"
                  >
                    {product.sourceUrl ?? 'غير متوفر'}
                  </span>
                  {product.sourceUrl && (
                    <button
                      type="button"
                      onClick={() => handleCopy(product.sourceUrl!, 'productUrl')}
                      aria-label="نسخ رابط المنتج"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-ink)] hover:underline shrink-0 cursor-pointer"
                    >
                      {copiedField === 'productUrl' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedField === 'productUrl' ? 'تم' : 'نسخ'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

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

            {product.sourceSite === 'yemenoffers' && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50/75 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <FileText
                      className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      الأصناف المكتوبة في العرض ({resolvedWrittenItems.length} صنف)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {currentPageCopyText && (
                      <button
                        type="button"
                        onClick={() => handleCopy(currentPageCopyText, 'pageItems')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#0F1520] border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold cursor-pointer"
                      >
                        {copiedField === 'pageItems' ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>
                          {copiedField === 'pageItems' ? 'تم النسخ' : `نسخ صفحة ${activePageNumber}`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => runPageExtraction(product, true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      {isAnalyzing ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3 h-3" />
                      )}
                      <span>
                        {isAnalyzing
                          ? 'جاري قراءة الصفحات...'
                          : resolvedWrittenItems.length > 0
                          ? 'تحديث القراءة'
                          : 'قراءة كل الصفحات'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Scope Tabs: Current Page vs All Pages */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setItemsScopeTab('page')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      itemsScopeTab === 'page'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-[#0F1520] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                    }`}
                  >
                    أصناف صفحة {activePageNumber} ({currentPageItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemsScopeTab('all')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      itemsScopeTab === 'all'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-[#0F1520] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                    }`}
                  >
                    كل الصفحات ({resolvedWrittenItems.length})
                  </button>
                </div>

                {flyerAnalysisError && (
                  <p className="text-[11px] text-rose-700 dark:text-rose-300">
                    {flyerAnalysisError}
                  </p>
                )}

                {isAnalyzing && resolvedWrittenItems.length === 0 ? (
                  <p className="text-[11px] text-emerald-800 dark:text-emerald-200 py-2">
                    جاري الدخول على صفحات البروشور ({validGallery.length} صفحة) وقراءة الأصناف المكتوبة والأسعار...
                  </p>
                ) : itemsScopeTab === 'page' ? (
                  <div className="space-y-1.5 text-[11px]">
                    {currentPageSummary && (
                      <p className="font-bold text-slate-800 dark:text-slate-100">
                        محتوى صفحة {activePageNumber}: {currentPageSummary.pageTitle}
                      </p>
                    )}
                    {currentPageItems.length > 0 ? (
                      <ul className="space-y-1 max-h-48 overflow-y-auto">
                        {currentPageItems.map((item, idx) => (
                          <li
                            key={`p-${activePageNumber}-${idx}`}
                            className="flex items-center justify-between gap-2 bg-white/90 dark:bg-black/25 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-white/10"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 dark:text-white truncate">
                                {item.productName}
                              </p>
                              {(item.size || item.note) && (
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                  {[item.size, item.note].filter(Boolean).join(' · ')}
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 text-left tabular-nums">
                              {item.offerPrice > 0 ? (
                                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                  {formatPriceNumber(item.offerPrice)} ر.ي
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-orange-700 dark:text-orange-300">
                                  عرض ترويجي
                                </span>
                              )}
                              {item.previousPrice && item.previousPrice > item.offerPrice && (
                                <span className="block text-[10px] text-slate-400 line-through">
                                  {formatPriceNumber(item.previousPrice)} ر.ي
                                </span>
                              )}
                              {(item.savingsAmount ?? 0) > 0 && (
                                <span className="block text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">
                                  توفير {formatPriceNumber(item.savingsAmount ?? 0)} ر.ي
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {resolvedWrittenItems.length > 0
                          ? `لا توجد أصناف إضافية مسجلة في صفحة ${activePageNumber} (قد تكون صفحة غلاف أو عنوان ترويجي).`
                          : 'اضغط على «قراءة كل الصفحات» لاستخراج الأصناف المكتوبة من كل صفحة.'}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2 text-[11px] max-h-56 overflow-y-auto">
                    {(flyerAnalysis?.totalSavingsAmount ?? 0) > 0 && (
                      <p className="font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">
                        إجمالي التوفير المقدر:{' '}
                        {formatPriceNumber(flyerAnalysis?.totalSavingsAmount ?? 0)} ر.ي
                      </p>
                    )}
                    {resolvedWrittenItems.map((item, idx) => (
                      <div
                        key={`all-${idx}`}
                        onClick={() => {
                          if (item.pageNumber >= 1 && item.pageNumber <= validGallery.length) {
                            setActivePageIndex(item.pageNumber - 1);
                          }
                        }}
                        className="flex items-center justify-between gap-2 bg-white/90 dark:bg-black/25 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-white/10 cursor-pointer hover:border-emerald-400"
                      >
                        <div className="min-w-0">
                          <span className="inline-block px-1.5 py-0.5 ml-1.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 text-[9px] font-bold">
                            صفحة {item.pageNumber}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {item.productName}
                          </span>
                          {(item.size || item.note) && (
                            <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {[item.size, item.note].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
                          {item.offerPrice > 0
                            ? `${formatPriceNumber(item.offerPrice)} ر.ي`
                            : item.note || 'عرض'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Highlights */}
            <ul className="space-y-1.5 border-t border-slate-100 dark:border-white/10 pt-3 mb-4">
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

            {product.sourceUrl && /^https?:\/\//i.test(product.sourceUrl) && (
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-ink)] hover:underline mb-4"
              >
                <span>
                  {product.sourceSite === 'tawfeer'
                    ? 'فتح رابط المنتج في توفير هايبر (tawfeerhyper.com)'
                    : product.sourceSite === 'qeu'
                    ? 'فتح رابط المنتج في تطبيق كيو (qeu.app)'
                    : product.sourceSite === 'taibah'
                    ? 'فتح رابط المنتج في طيبة هايبرماركت (taibah-hm.com)'
                    : product.sourceSite === 'smsm'
                    ? 'فتح رابط المنتج في متجر سمسم (smsm.market)'
                    : product.sourceSite === 'mandrain'
                    ? 'فتح رابط المنتج في سوبرماركت ماندرين (mandrain.com)'
                    : product.sourceSite === 'yemenfiy'
                    ? 'فتح رابط المنتج في متجر يمنيفاي (yemenfiy.com)'
                    : product.sourceSite === 'azab'
                    ? 'فتح رابط المنتج في العزب أونلاين (azab-online.com)'
                    : product.sourceSite === 'yemenoffers'
                    ? 'فتح العرض في دليل عروض الهايبرات (yemenoffers.online)'
                    : 'فتح رابط المنتج في سليمان بلس (sulimanplus.com)'}
                </span>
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
