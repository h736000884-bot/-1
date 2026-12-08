import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import {
  AzabRawRow,
  MandrainRawRow,
  parseAzabCatalogRows,
  parseMandrainCatalogRows,
  parseSmsmCatalogRows,
  parseYemenfiyCatalogRows,
  parseYemenOffersCatalogRows,
  SmsmRawRow,
  YemenfiyRawRow,
} from '../utils/parseCatalog';
import {
  fetchSupermarketOffersAuto,
  getApiUrl,
} from '../utils/yemenOffersDirect';

export type YemenExtraStoreKey =
  | 'smsm'
  | 'yemenfiy'
  | 'yemenoffers'
  | 'mandrain'
  | 'azab';

interface YemenMarketsModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeCounts: Record<YemenExtraStoreKey, number>;
  initialFocusStore?: YemenExtraStoreKey | null;
  onImportProducts: (
    storeKey: YemenExtraStoreKey,
    products: Product[]
  ) => { added: number; updated: number };
}

interface StoreCardConfig {
  key: YemenExtraStoreKey;
  title: string;
  domain: string;
  url: string;
  description: string;
  accentBg: string;
  accentText: string;
  btnClass: string;
}

const YEMEN_STORES: StoreCardConfig[] = [
  {
    key: 'smsm',
    title: 'متجر سمسم الإلكتروني',
    domain: 'smsm.market',
    url: 'https://smsm.market/',
    description: 'سوبرماركت ومقاضي ومنتجات منزلية (سحب سريع 500 أو الكتالوج الكامل +3,300 صنف).',
    accentBg: 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/25',
    accentText: 'text-cyan-900 dark:text-cyan-200',
    btnClass: 'bg-cyan-600 hover:bg-cyan-700',
  },
  {
    key: 'mandrain',
    title: 'سوبرماركت ماندرين · صنعاء',
    domain: 'mandrain.com',
    url: 'https://mandrain.com/products',
    description: 'خضروات وفواكه طازجة ومقاضي يومية بالريال اليمني مع الأسعار والصور.',
    accentBg: 'bg-lime-50 dark:bg-lime-500/10 border-lime-200 dark:border-lime-500/25',
    accentText: 'text-lime-900 dark:text-lime-200',
    btnClass: 'bg-lime-600 hover:bg-lime-700',
  },
  {
    key: 'yemenfiy',
    title: 'متجر يمنيفاي · صنعاء وعدن',
    domain: 'yemenfiy.com',
    url: 'https://yemenfiy.com/',
    description: 'بقالة، عسل يمني، مؤونة، وأجهزة منزلية مع الأسعار والوصف الكامل.',
    accentBg: 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/25',
    accentText: 'text-indigo-900 dark:text-indigo-200',
    btnClass: 'bg-indigo-600 hover:bg-indigo-700',
  },
  {
    key: 'azab',
    title: 'العزب للتجارة أونلاين · صنعاء',
    domain: 'azab-online.com',
    url: 'https://azab-online.com/',
    description: 'تجهيزات ومستلزمات المطبخ والمنزل بالريال اليمني (آلاف الأصناف بالصور).',
    accentBg: 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25',
    accentText: 'text-rose-900 dark:text-rose-200',
    btnClass: 'bg-rose-600 hover:bg-rose-700',
  },
  {
    key: 'yemenoffers',
    title: 'عروض الهايبرات · سوبرماركت فقط',
    domain: 'yemenoffers.online',
    url: 'https://yemenoffers.online/category/supermarket',
    description: 'عروض قسم السوبرماركت فقط من الهايبرات والمولات في صنعاء مع تواريخ السريان وصفحات البروشور.',
    accentBg: 'bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/25',
    accentText: 'text-orange-950 dark:text-orange-200',
    btnClass: 'bg-orange-600 hover:bg-orange-700',
  },
];

export function YemenMarketsModal({
  isOpen,
  onClose,
  storeCounts,
  initialFocusStore,
  onImportProducts,
}: YemenMarketsModalProps) {
  const [smsmMode, setSmsmMode] = useState<'quick' | 'all'>('quick');
  const [azabPages, setAzabPages] = useState<15 | 40>(15);
  const [loadingStore, setLoadingStore] = useState<YemenExtraStoreKey | 'all' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setStatusMessage(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loadingStore) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, loadingStore, onClose]);

  if (!isOpen) return null;

  const fetchSingleStore = async (key: YemenExtraStoreKey): Promise<Product[]> => {
    if (key === 'smsm') {
      const res = await fetch(getApiUrl('/api/smsm/fetch-catalog'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: smsmMode }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        items?: SmsmRawRow[];
      } | null;
      if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
        throw new Error(data?.message || 'تعذر سحب أصناف متجر سمسم.');
      }
      return parseSmsmCatalogRows(data.items, 50000);
    }

    if (key === 'yemenfiy') {
      const res = await fetch(getApiUrl('/api/yemenfiy/fetch-catalog'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        items?: YemenfiyRawRow[];
      } | null;
      if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
        throw new Error(data?.message || 'تعذر سحب أصناف متجر يمنيفاي.');
      }
      return parseYemenfiyCatalogRows(data.items, 60000);
    }

    if (key === 'yemenoffers') {
      const rows = await fetchSupermarketOffersAuto();
      if (rows.length === 0) {
        throw new Error('تعذر سحب عروض السوبرماركت حالياً.');
      }
      return parseYemenOffersCatalogRows(rows, 70000);
    }

    if (key === 'mandrain') {
      const res = await fetch(getApiUrl('/api/mandrain/fetch-catalog'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        items?: MandrainRawRow[];
      } | null;
      if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
        throw new Error(data?.message || 'تعذر سحب أصناف سوبرماركت ماندرين.');
      }
      return parseMandrainCatalogRows(data.items, 80000);
    }

    const res = await fetch(getApiUrl('/api/azab/fetch-catalog'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maxPages: azabPages }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
      items?: AzabRawRow[];
    } | null;
    if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
      throw new Error(data?.message || 'تعذر سحب أصناف متجر العزب أونلاين.');
    }
    return parseAzabCatalogRows(data.items, 90000);
  };

  const handleSyncStore = async (store: StoreCardConfig) => {
    if (loadingStore) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setLoadingStore(store.key);

    try {
      const parsed = await fetchSingleStore(store.key);
      if (parsed.length === 0) {
        throw new Error(`لم يُعثر على أصناف صالحة في ${store.domain}.`);
      }
      const { added, updated } = onImportProducts(store.key, parsed);
      setStatusMessage(
        `تم سحب ${formatPriceNumber(parsed.length)} صنف من ${store.title} (${formatPriceNumber(
          added
        )} جديد + ${formatPriceNumber(updated)} محدث).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : `تعذر السحب من ${store.domain}.`
      );
    } finally {
      setLoadingStore(null);
    }
  };

  const handleSyncAllStores = async () => {
    if (loadingStore) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setLoadingStore('all');

    let totalParsed = 0;
    let totalAdded = 0;
    const failed: string[] = [];

    for (const store of YEMEN_STORES) {
      try {
        const parsed = await fetchSingleStore(store.key);
        if (parsed.length > 0) {
          const { added } = onImportProducts(store.key, parsed);
          totalParsed += parsed.length;
          totalAdded += added;
        }
      } catch {
        failed.push(store.title);
      }
    }

    if (totalParsed === 0) {
      setErrorMessage('تعذر جلب الأصناف من الهايبرات المحددة. حاول مجدداً.');
    } else {
      setStatusMessage(
        `تم سحب ${formatPriceNumber(totalParsed)} صنف إجمالاً من الهايبرات اليمنية (${formatPriceNumber(
          totalAdded
        )} جديد)${failed.length > 0 ? ` — تعذر: ${failed.join('، ')}` : ''}.`
      );
    }
    setLoadingStore(null);
  };

  const totalExtraCount =
    storeCounts.smsm +
    storeCounts.mandrain +
    storeCounts.yemenfiy +
    storeCounts.azab +
    storeCounts.yemenoffers;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-2.5 sm:p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="yemen-markets-title"
      onClick={() => {
        if (!loadingStore) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-gradient-to-l from-cyan-600/10 via-transparent to-transparent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-600 text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="yemen-markets-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
              >
                بوابة الهايبرات والمتاجر اليمنية (5 متاجر مباشرة)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                سمسم · ماندرين · يمنيفاي · العزب · عروض الهايبرات — المحمّل: {formatPriceNumber(totalExtraCount)} صنف
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(loadingStore)}
            aria-label="إغلاق بوابة الهايبرات اليمنية"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
            <span className="text-xs text-slate-600 dark:text-slate-300">
              يمكنك سحب متجر محدد أو جميع المتاجر الخمسة دفعة واحدة وتصديرها إلى Excel.
            </span>
            <button
              type="button"
              onClick={handleSyncAllStores}
              disabled={Boolean(loadingStore)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              {loadingStore === 'all' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {loadingStore === 'all'
                  ? 'جاري سحب كل المتاجر...'
                  : 'سحب الـ 5 متاجر دفعة واحدة'}
              </span>
            </button>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {YEMEN_STORES.map((store) => {
              const isFocused = initialFocusStore === store.key;
              const isSpinning =
                loadingStore === store.key || loadingStore === 'all';
              const loadedCount = storeCounts[store.key] ?? 0;

              return (
                <div
                  key={store.key}
                  className={`p-3.5 rounded-xl border ${store.accentBg} ${
                    isFocused ? 'ring-2 ring-[var(--brand)]' : ''
                  } flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Store className={`w-4 h-4 shrink-0 ${store.accentText}`} aria-hidden="true" />
                      <h3 className={`text-sm font-bold ${store.accentText}`}>
                        {store.title}
                      </h3>
                      <a
                        href={store.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:underline"
                        dir="ltr"
                      >
                        <span>{store.domain}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-black/25 text-[11px] font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        {formatPriceNumber(loadedCount)} صنف
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {store.description}
                    </p>

                    {store.key === 'smsm' && (
                      <div className="flex items-center gap-2 pt-1 text-[11px]">
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="smsmMode"
                            checked={smsmMode === 'quick'}
                            onChange={() => setSmsmMode('quick')}
                          />
                          <span>سريع (500 صنف)</span>
                        </label>
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="smsmMode"
                            checked={smsmMode === 'all'}
                            onChange={() => setSmsmMode('all')}
                          />
                          <span>الكتالوج الكامل (+3,300)</span>
                        </label>
                      </div>
                    )}

                    {store.key === 'azab' && (
                      <div className="flex items-center gap-2 pt-1 text-[11px]">
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="azabPages"
                            checked={azabPages === 15}
                            onChange={() => setAzabPages(15)}
                          />
                          <span>سريع (~540 صنف)</span>
                        </label>
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="azabPages"
                            checked={azabPages === 40}
                            onChange={() => setAzabPages(40)}
                          />
                          <span>موسّع (~1,440 صنف)</span>
                        </label>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSyncStore(store)}
                    disabled={Boolean(loadingStore)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${store.btnClass}`}
                  >
                    {isSpinning ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isSpinning ? 'جاري السحب...' : 'سحب الأصناف'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>اتصال مباشر بمواقع المتاجر الخمسة بالريال اليمني</span>
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(loadingStore)}
            className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer disabled:opacity-40"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
