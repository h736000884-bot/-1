import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Store,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import { parseTaibahCatalogRows, TaibahRawRow } from '../utils/parseCatalog';
import { getApiUrl } from '../utils/yemenOffersDirect';

interface TaibahConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onImportProducts: (products: Product[]) => { added: number; updated: number };
}

const TAIBAH_WEB_URL = 'https://taibah-hm.com/';

export function TaibahConnectModal({
  isOpen,
  onClose,
  existingCount,
  onImportProducts,
}: TaibahConnectModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const fetchRes = await fetch(getApiUrl('/api/taibah/fetch-catalog'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = (await fetchRes.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        totalFetched?: number;
        pricedCount?: number;
        items?: TaibahRawRow[];
      } | null;

      if (!fetchRes.ok || !data?.ok || !Array.isArray(data.items)) {
        throw new Error(
          data?.message || 'تعذر جلب الأصناف المباشرة من موقع طيبة هايبرماركت.'
        );
      }

      const parsed = parseTaibahCatalogRows(data.items, 40000);
      if (parsed.length === 0) {
        throw new Error('لم يُعثر على أصناف صالحة في استجابة taibah-hm.com.');
      }

      const pricedCount =
        typeof data.pricedCount === 'number'
          ? data.pricedCount
          : parsed.filter((p) => p.price > 0).length;

      const { added, updated } = onImportProducts(parsed);
      setSuccessMessage(
        `تم سحب ${formatPriceNumber(
          parsed.length
        )} صنف مباشر من taibah-hm.com (منها ${formatPriceNumber(
          pricedCount
        )} مسعّر · ${formatPriceNumber(added)} جديد + ${formatPriceNumber(
          updated
        )} محدث).`
      );

      window.setTimeout(() => {
        onClose();
      }, 1100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بخادم طيبة هايبرماركت.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taibah-connect-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-gradient-to-l from-amber-500/10 via-transparent to-transparent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <Store className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="taibah-connect-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
              >
                بوابة طيبة هايبرماركت · taibah-hm.com
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                سحب أحدث المنتجات والأسعار والأقسام والصور مباشرة من الموقع
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="إغلاق بوابة طيبة هايبرماركت"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSync} className="p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-200">
            <span>
              المحمّل حالياً من طيبة:{' '}
              <strong className="tabular-nums">
                {formatPriceNumber(existingCount)}
              </strong>{' '}
              صنف (متاح السحب الفوري من taibah-hm.com).
            </span>
            <a
              href={TAIBAH_WEB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300 hover:underline shrink-0"
            >
              <span>taibah-hm.com</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
            <p className="font-bold text-slate-800 dark:text-slate-100">
              ما الذي سيتم جلبه من طيبة هايبرماركت؟
            </p>
            <p>
              يقرأ النظام الأصناف المنشورة وصفحات الأقسام مباشرة لاستخراج الاسم، الوصف، السعر بالريال اليمني، رمز SKU، رابط الصورة، ورابط المنتج، ثم تجهيزها للتصفح والتصدير بصيغة Excel وCSV وJSON.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              اتصال مباشر وآمن بخادم taibah-hm.com فقط
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer disabled:opacity-40"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting
                    ? 'جاري السحب من طيبة...'
                    : 'سحب أصناف طيبة هايبرماركت'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
