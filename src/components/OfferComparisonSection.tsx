import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { Product } from '../types';
import { buildPlatformOfferComparisons } from '../utils/compareOffers';
import { formatPriceNumber } from '../utils/formatPrice';
import {
  analyzeOfferFlyerWithPlatform,
  FlyerAnalysisResult,
} from '../utils/yemenOffersDirect';

interface OfferComparisonSectionProps {
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
}

export function OfferComparisonSection({
  allProducts,
  onSelectProduct,
}: OfferComparisonSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [analyzingOfferId, setAnalyzingOfferId] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResults, setAnalysisResults] = useState<
    Record<string, FlyerAnalysisResult>
  >({});

  const summary = useMemo(
    () => buildPlatformOfferComparisons(allProducts, 80),
    [allProducts]
  );

  const supermarketFlyers = useMemo(
    () =>
      allProducts.filter(
        (p) => p.sourceSite === 'yemenoffers' || p.moduleKey === 'yemenoffers'
      ),
    [allProducts]
  );

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return summary.rows.slice(0, 15);
    return summary.rows
      .filter(
        (r) =>
          r.offerName.toLowerCase().includes(q) ||
          r.storeName.toLowerCase().includes(q) ||
          r.platformReferenceName.toLowerCase().includes(q)
      )
      .slice(0, 25);
  }, [summary.rows, searchTerm]);

  const handleAnalyzeFlyer = async (offer: Product) => {
    const urls =
      offer.galleryImages && offer.galleryImages.length > 0
        ? offer.galleryImages
        : offer.image
        ? [offer.image]
        : [];
    if (urls.length === 0 || analyzingOfferId) return;

    setAnalyzingOfferId(offer.id);
    setAnalysisError(null);
    try {
      const result = await analyzeOfferFlyerWithPlatform(offer.id, urls);
      setAnalysisResults((prev) => ({ ...prev, [offer.id]: result }));
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'تعذر تحليل البروشور ومقارنته مع المنصة.'
      );
    } finally {
      setAnalyzingOfferId(null);
    }
  };

  return (
    <div className="mb-6 bg-white dark:bg-[#111827] border border-emerald-200/80 dark:border-emerald-500/25 rounded-2xl overflow-hidden shadow-xs">
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className="w-full px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-l from-emerald-600/10 via-transparent to-transparent text-right cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Calculator className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              مقارنة أسعار العروض مع المنصة وحساب التوفير
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              مقارنة فورية لـ {formatPriceNumber(summary.totalDealsCount)} عرض مسعّر + تحليل بروشورات السوبرماركت
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {summary.totalSavingsAmount > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold tabular-nums">
              توفير إجمالي: {formatPriceNumber(summary.totalSavingsAmount)} ر.ي
            </span>
          )}
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-white/10 space-y-5">
          {/* Summary KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <div className="p-3 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200/70 dark:border-white/10">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                العروض المقارنة
              </p>
              <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatPriceNumber(summary.totalDealsCount)} عرض
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200/70 dark:border-white/10">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                إجمالي سعر المنصة
              </p>
              <p className="text-base sm:text-lg font-bold text-slate-700 dark:text-slate-200 tabular-nums mt-0.5">
                {formatPriceNumber(summary.totalPlatformValue)} ر.ي
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25">
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                إجمالي التوفير
              </p>
              <p className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
                {formatPriceNumber(summary.totalSavingsAmount)} ر.ي
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25">
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                متوسط نسبة التوفير
              </p>
              <p className="text-base sm:text-lg font-bold text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
                {summary.averageSavingsPercent}%
              </p>
            </div>
          </div>

          {/* Supermarket Flyer OCR & Comparison */}
          {supermarketFlyers.length > 0 && (
            <div className="p-3.5 rounded-xl bg-orange-50/60 dark:bg-orange-500/5 border border-orange-200/80 dark:border-orange-500/20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-600 shrink-0" aria-hidden="true" />
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    تحليل ومقارنة أسعار بروشورات السوبرماركت مع المنصة
                  </h4>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  استخراج الأسعار من صور البروشورات ومطابقتها بكتالوج سليمان بلس
                </span>
              </div>

              {analysisError && (
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{analysisError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {supermarketFlyers.map((flyer) => {
                  const res = analysisResults[flyer.id];
                  const isBusy = analyzingOfferId === flyer.id;
                  const cleanStore =
                    flyer.storeName?.replace(' · yemenoffers.online', '') ??
                    'سوبرماركت';
                  return (
                    <div
                      key={flyer.id}
                      className="p-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-orange-600">
                            {cleanStore}
                          </span>
                          <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {flyer.name.split(' — ')[0]}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {flyer.unit}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAnalyzeFlyer(flyer)}
                          disabled={Boolean(analyzingOfferId)}
                          className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer shrink-0 inline-flex items-center gap-1"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          <span>{isBusy ? 'يحلل...' : 'قارن بالمنصة'}</span>
                        </button>
                      </div>

                      {res?.items && res.items.length > 0 && (
                        <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-1 text-[11px]">
                          <div className="flex items-center justify-between font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                            <span>
                              المستخرج: {res.totalItemsExtracted} صنف (طُوبق{' '}
                              {res.matchedItemsCount})
                            </span>
                            <span>
                              التوفير:{' '}
                              {formatPriceNumber(res.totalSavingsAmount ?? 0)} ر.ي
                            </span>
                          </div>
                          <ul className="space-y-0.5 max-h-28 overflow-y-auto">
                            {res.items.slice(0, 6).map((item, idx) => (
                              <li
                                key={`${flyer.id}-${idx}`}
                                className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300"
                              >
                                <span className="truncate">
                                  ص{item.pageNumber}: {item.productName}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  {item.offerPrice > 0
                                    ? `${formatPriceNumber(item.offerPrice)} ر.ي`
                                    : item.note || 'عرض'}
                                  {(item.savingsAmount ?? 0) > 0
                                    ? ` (-${formatPriceNumber(item.savingsAmount ?? 0)})`
                                    : ''}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Priced Offers Comparison Table */}
          {summary.rows.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  جدول مقارنة العروض المسعّرة ومقدار التوفير
                </h4>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ابحث داخل العروض المقارنة..."
                  className="px-3 py-1.5 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)] w-full sm:w-64"
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-right text-xs">
                  <thead className="bg-[#F4F6F9] dark:bg-[#0F1520] text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-white/10">
                    <tr>
                      <th className="py-2.5 px-3 font-bold">العرض / الصنف</th>
                      <th className="py-2.5 px-3 font-bold whitespace-nowrap">
                        المصدر
                      </th>
                      <th className="py-2.5 px-3 font-bold whitespace-nowrap">
                        سعر المنصة
                      </th>
                      <th className="py-2.5 px-3 font-bold whitespace-nowrap">
                        سعر العرض
                      </th>
                      <th className="py-2.5 px-3 font-bold whitespace-nowrap">
                        التوفير
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {filteredRows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => onSelectProduct(row.product)}
                        className="hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white max-w-[240px]">
                          <p className="truncate">{row.offerName}</p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {row.platformReferenceName}
                          </p>
                        </td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {row.moduleName}
                        </td>
                        <td className="py-2 px-3 text-slate-400 line-through tabular-nums whitespace-nowrap">
                          {formatPriceNumber(row.platformPrice)} ر.ي
                        </td>
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {formatPriceNumber(row.offerPrice)} ر.ي
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold tabular-nums">
                            <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                            <span>
                              {formatPriceNumber(row.savingsAmount)} ر.ي (
                              {row.savingsPercent}%)
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
