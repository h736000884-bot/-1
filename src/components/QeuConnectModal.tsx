import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Smartphone,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import { parseQeuCatalogRows } from '../utils/parseCatalog';
import { getApiUrl } from '../utils/yemenOffersDirect';

interface QeuConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onImportProducts: (products: Product[]) => number;
}

type ConnectMode = 'login' | 'token';
type QeuPortal = 'admin' | 'store';

export function QeuConnectModal({
  isOpen,
  onClose,
  existingCount,
  onImportProducts,
}: QeuConnectModalProps) {
  const [mode, setMode] = useState<ConnectMode>('login');
  const [portal, setPortal] = useState<QeuPortal>('admin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [manualToken, setManualToken] = useState('');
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

  const fetchCatalogWithToken = async (bearerToken: string) => {
    const cleanToken = bearerToken.replace(/^Bearer\s+/i, '').trim();
    const res = await fetch(getApiUrl('/api/qeu/fetch-catalog'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cleanToken}`,
      },
      body: JSON.stringify({}),
    });

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
      items?: Record<string, unknown>[];
      endpoint?: string;
    } | null;

    if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
      throw new Error(
        data?.message || 'تعذر جلب الأصناف من كيو. تأكد من صلاحية الجلسة.'
      );
    }

    const parsed = parseQeuCatalogRows(data.items, 20000 + existingCount);
    if (parsed.length === 0) {
      throw new Error(
        'تم الاتصال بنجاح، لكن لم يُعثر على أصناف مقروءة في هذا الحساب.'
      );
    }

    const addedCount = onImportProducts(parsed);
    setSuccessMessage(
      addedCount > 0
        ? `تم استيراد ${formatPriceNumber(addedCount)} صنف من تطبيق كيو (qeu.app) بنجاح.`
        : `تم جلب ${formatPriceNumber(parsed.length)} صنف من كيو (موجودة بالفعل في القائمة).`
    );

    window.setTimeout(() => {
      onClose();
    }, 900);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === 'token') {
        const clean = manualToken.replace(/^Bearer\s+/i, '').trim();
        if (clean.length < 12) {
          throw new Error('يرجى لصق رمز جلسة (Bearer Token) صالح من كيو.');
        }
        await fetchCatalogWithToken(clean);
        setManualToken('');
        return;
      }

      const trimmedId = identifier.trim();
      if (!trimmedId || !password) {
        throw new Error('يرجى إدخال البريد الإلكتروني أو الجوال وكلمة المرور.');
      }

      const loginRes = await fetch(getApiUrl('/api/qeu/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portal,
          identifier: trimmedId,
          password,
        }),
      });

      // Clear password immediately from React memory state after sending
      setPassword('');

      const loginData = (await loginRes.json().catch(() => null)) as {
        ok?: boolean;
        token?: string;
        message?: string;
      } | null;

      if (!loginRes.ok || !loginData?.ok || !loginData.token) {
        throw new Error(
          loginData?.message ||
            'تعذر تسجيل الدخول في كيو. تحقق من البوابة أو بيانات الحساب.'
        );
      }

      await fetchCatalogWithToken(loginData.token);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء الاتصال بكيو.'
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
      aria-labelledby="qeu-connect-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-gradient-to-l from-violet-600/10 via-transparent to-transparent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="qeu-connect-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
              >
                ربط وسحب أصناف تطبيق كيو · qeu.app
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                سحب الصنف، الوصف، السعر، الباركود ورابط الصورة مباشرة للتصدير إلى Excel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="إغلاق نافذة كيو"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>تسجيل الدخول بحساب كيو</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('token');
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'token'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>لصق رمز الجلسة (Token)</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {mode === 'login' ? (
            <>
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  بوابة حساب كيو
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPortal('admin')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      portal === 'admin'
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-500/15 text-violet-800 dark:text-violet-200'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    إدارة كيو (admin.qeu.app)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortal('store')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      portal === 'store'
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-500/15 text-violet-800 dark:text-violet-200'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    المخزون (store.qeu.app)
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="qeu-identifier"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  البريد الإلكتروني أو رقم الجوال
                </label>
                <input
                  id="qeu-identifier"
                  type="text"
                  dir="ltr"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@qeu.app أو 05xxxxxxxx"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-600"
                />
              </div>

              <div>
                <label
                  htmlFor="qeu-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  كلمة المرور
                </label>
                <input
                  id="qeu-password"
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-600"
                />
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="qeu-token-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                رمز الجلسة (Authorization Bearer Token)
              </label>
              <textarea
                id="qeu-token-input"
                dir="ltr"
                rows={4}
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-violet-600 resize-none"
              />
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                يمكنك نسخ رمز الجلسة من بوابة كيو بعد تسجيل الدخول في المتصفح (من أدوات المطور ← Network ← Authorization)، ولن يتم تخزين الرمز نهائياً على الجهاز.
              </p>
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
              اتصال مباشر ومشفّر مع خادم api.qeu.app فقط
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
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                {isSubmitting && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting ? 'جاري الجلب من كيو...' : 'اتصال وجلب الأصناف'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
