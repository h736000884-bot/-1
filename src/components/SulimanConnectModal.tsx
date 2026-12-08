import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  RefreshCw,
  Store,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import { parseCatalogRows, SulimanRawRow } from '../utils/parseCatalog';
import { getApiUrl } from '../utils/yemenOffersDirect';

interface SulimanConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onImportProducts: (products: Product[]) => { added: number; updated: number };
}

type SulimanAuthMode = 'direct' | 'login';
type SulimanMod = 'hyper' | 'mall' | 'mathaq';

const SULIMAN_WEB_URL = 'https://sulimanplus.com/';

export function SulimanConnectModal({
  isOpen,
  onClose,
  existingCount,
  onImportProducts,
}: SulimanConnectModalProps) {
  const [authMode, setAuthMode] = useState<SulimanAuthMode>('direct');
  const [selectedModules, setSelectedModules] = useState<SulimanMod[]>([
    'hyper',
    'mall',
    'mathaq',
  ]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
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

  const toggleModule = (mod: SulimanMod) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (selectedModules.length === 0) {
      setErrorMessage('يرجى اختيار قسم واحد على الأقل للتحديث (هايبر / مول / مذاق).');
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      let token = '';
      if (authMode === 'login') {
        const trimmedId = identifier.trim();
        if (!trimmedId || !password) {
          throw new Error('يرجى إدخال رقم الجوال أو البريد الإلكتروني وكلمة المرور.');
        }

        const loginRes = await fetch(getApiUrl('/api/suliman/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: trimmedId,
            password,
          }),
        });

        setPassword('');

        const loginData = (await loginRes.json().catch(() => null)) as {
          ok?: boolean;
          token?: string;
          message?: string;
        } | null;

        if (!loginRes.ok || !loginData?.ok || !loginData.token) {
          throw new Error(
            loginData?.message || 'فشل تسجيل الدخول في سليمان بلس.'
          );
        }

        token = loginData.token;
      }

      const fetchRes = await fetch(getApiUrl('/api/suliman/fetch-catalog'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ modules: selectedModules }),
      });

      const data = (await fetchRes.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        totalFetched?: number;
        items?: SulimanRawRow[];
      } | null;

      if (!fetchRes.ok || !data?.ok || !Array.isArray(data.items)) {
        throw new Error(
          data?.message || 'تعذر جلب الأصناف المباشرة من خادم سليمان بلس.'
        );
      }

      const parsed = parseCatalogRows(data.items, 30000);
      if (parsed.length === 0) {
        throw new Error('لم يُعثر على أصناف صالحة في استجابة سليمان بلس.');
      }

      const { added, updated } = onImportProducts(parsed);
      setSuccessMessage(
        `تم سحب ${formatPriceNumber(
          parsed.length
        )} صنف مباشر من sulimanplus.com (${formatPriceNumber(
          added
        )} جديد + ${formatPriceNumber(updated)} محدث الأسعار).`
      );

      window.setTimeout(() => {
        onClose();
      }, 1100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بسليمان بلس.'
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
      aria-labelledby="suliman-connect-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-gradient-to-l from-blue-600/10 via-transparent to-transparent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--brand)] text-white flex items-center justify-center shrink-0">
              <Store className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="suliman-connect-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
              >
                بوابة التحديث المباشر · سليمان بلس
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                سحب أحدث الأصناف والأسعار والصور مباشرة من خادم sulimanplus.com
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="إغلاق بوابة سليمان بلس"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Banner */}
        <div className="px-5 pt-4 space-y-3">
          <div className="p-3 rounded-xl bg-blue-50/90 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-900 dark:text-blue-200">
            <span>
              المحمّل حالياً:{' '}
              <strong className="tabular-nums">
                {formatPriceNumber(existingCount)}
              </strong>{' '}
              صنف (متاح التحديث الفوري من الموقع دون أي حظر).
            </span>
            <a
              href={SULIMAN_WEB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[var(--brand-ink)] hover:underline shrink-0"
            >
              <span>sulimanplus.com</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>

          {/* Auth Mode Switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setAuthMode('direct');
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                authMode === 'direct'
                  ? 'bg-[var(--brand)] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>تحديث وسحب مباشر</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-[var(--brand)] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>دخول بحساب سليمان (اختياري)</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSync} className="p-5 space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              الأقسام المطلوب سحبها وتحديثها:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'hyper', label: 'هايبر' },
                  { id: 'mall', label: 'مول' },
                  { id: 'mathaq', label: 'مذاق' },
                ] as const
              ).map((item) => {
                const active = selectedModules.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleModule(item.id)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand)] bg-blue-50 dark:bg-blue-500/15 text-[var(--brand-ink)]'
                        : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {authMode === 'login' && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="suliman-identifier"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  رقم الجوال أو البريد الإلكتروني
                </label>
                <input
                  id="suliman-identifier"
                  type="text"
                  dir="ltr"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="77xxxxxxx أو name@example.com"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                />
              </div>

              <div>
                <label
                  htmlFor="suliman-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  كلمة المرور
                </label>
                <input
                  id="suliman-password"
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                />
              </div>
            </div>
          )}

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
              اتصال مباشر بخادم sulimanplus.com فقط دون حفظ بيانات الدخول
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
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                {isSubmitting && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting ? 'جاري السحب من سليمان...' : 'بدء السحب والتحديث'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
