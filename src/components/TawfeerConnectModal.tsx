import { useEffect, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  Lock,
  ShoppingCart,
  Upload,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import {
  mapSpreadsheetRowToTawfeerRow,
  parseTawfeerCatalogRows,
  TawfeerRawRow,
} from '../utils/parseCatalog';
import { getApiUrl } from '../utils/yemenOffersDirect';

interface TawfeerConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onImportProducts: (products: Product[]) => number;
}

type PortalTab = 'api' | 'files';
type ApiAuthMode = 'direct' | 'login';

const TAWFEER_WEB_URL = 'https://www.tawfeerhyper.com/';
const TAWFEER_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.tawfeerhypertech.tawfeerhyper&hl=ar';

export function TawfeerConnectModal({
  isOpen,
  onClose,
  existingCount,
  onImportProducts,
}: TawfeerConnectModalProps) {
  const [tab, setTab] = useState<PortalTab>('api');
  const [authMode, setAuthMode] = useState<ApiAuthMode>('direct');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [cfClearance, setCfClearance] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCloudflareBlocked, setIsCloudflareBlocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsCloudflareBlocked(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const fetchCatalog = async (bearerToken: string, clearanceCookie: string) => {
    const cleanToken = bearerToken.replace(/^Bearer\s+/i, '').trim();
    const res = await fetch(getApiUrl('/api/tawfeer/fetch-catalog'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cleanToken.length >= 10
          ? { Authorization: `Bearer ${cleanToken}` }
          : {}),
      },
      body: JSON.stringify({
        cfClearance: clearanceCookie.trim(),
      }),
    });

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      cloudflareBlocked?: boolean;
      message?: string;
      items?: TawfeerRawRow[];
    } | null;

    if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
      if (data?.cloudflareBlocked) {
        setIsCloudflareBlocked(true);
      }
      throw new Error(
        data?.message || 'تعذر جلب الأصناف من خادم تطبيق التوفير هايبر.'
      );
    }

    const parsed = parseTawfeerCatalogRows(data.items, 10000 + existingCount, {
      allowZeroPrice: true,
    });
    if (parsed.length === 0) {
      throw new Error('تم الاتصال بنجاح، لكن لم يُعثر على أصناف صالحة.');
    }

    const addedCount = onImportProducts(parsed);
    setSuccessMessage(
      addedCount > 0
        ? `تم سحب واستيراد ${formatPriceNumber(
            addedCount
          )} صنف جديد من تطبيق التوفير هايبر بنجاح.`
        : `تم جلب ${formatPriceNumber(
            parsed.length
          )} صنف من تطبيق التوفير هايبر (موجودة مسبقاً).`
    );

    window.setTimeout(() => {
      onClose();
    }, 950);
  };

  const handleApiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsCloudflareBlocked(false);
    setIsSubmitting(true);

    try {
      let tokenToUse = manualToken;
      if (authMode === 'login') {
        const trimmedId = identifier.trim();
        if (!trimmedId || !password) {
          throw new Error('يرجى إدخال البريد الإلكتروني أو الجوال وكلمة المرور.');
        }

        const loginRes = await fetch(getApiUrl('/api/tawfeer/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: trimmedId,
            password,
            cfClearance: cfClearance.trim(),
          }),
        });

        setPassword('');

        const loginData = (await loginRes.json().catch(() => null)) as {
          ok?: boolean;
          cloudflareBlocked?: boolean;
          token?: string;
          message?: string;
        } | null;

        if (!loginRes.ok || !loginData?.ok || !loginData.token) {
          if (loginData?.cloudflareBlocked) {
            setIsCloudflareBlocked(true);
          }
          throw new Error(
            loginData?.message ||
              'تعذر تسجيل الدخول في تطبيق التوفير هايبر. تحقق من بيانات الحساب.'
          );
        }

        tokenToUse = loginData.token;
      }

      await fetchCatalog(tokenToUse, cfClearance);
      setManualToken('');
      setCfClearance('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بتطبيق التوفير هايبر.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const collectedRows: TawfeerRawRow[] = [];
      for (const file of Array.from(files)) {
        const lowerName = file.name.toLowerCase();
        if (lowerName.endsWith('.json')) {
          const text = await file.text();
          const parsedJson = JSON.parse(text) as unknown;

          const pushList = (list: unknown[], catHint?: string) => {
            for (const item of list) {
              if (!item || typeof item !== 'object') continue;
              const rec = item as Record<string, unknown>;
              if (
                typeof rec.title === 'string' ||
                typeof rec.name === 'string' ||
                typeof rec.name_ar === 'string'
              ) {
                collectedRows.push({
                  ...(rec as TawfeerRawRow),
                  categoryName:
                    (rec.categoryName as string | undefined) ??
                    (rec.category_name as string | undefined) ??
                    (typeof rec.category === 'string'
                      ? rec.category
                      : undefined) ??
                    catHint,
                });
              } else {
                const mapped = mapSpreadsheetRowToTawfeerRow(rec, catHint);
                if (mapped.title) collectedRows.push(mapped);
              }
            }
          };

          if (Array.isArray(parsedJson)) {
            pushList(parsedJson);
          } else if (parsedJson && typeof parsedJson === 'object') {
            const obj = parsedJson as Record<string, unknown>;
            if (Array.isArray(obj.products)) pushList(obj.products);
            else if (Array.isArray(obj.data)) pushList(obj.data);
            else if (Array.isArray(obj.items)) pushList(obj.items);
            else {
              for (const [key, val] of Object.entries(obj)) {
                if (Array.isArray(val)) pushList(val, key);
              }
            }
          }
        } else {
          const buffer = await file.arrayBuffer();
          const workbook = XLSX.read(buffer, { type: 'array' });
          for (const sheetName of workbook.SheetNames) {
            const sheet = workbook.Sheets[sheetName];
            if (!sheet) continue;
            const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(
              sheet,
              { defval: '' }
            );
            for (const rec of records) {
              const mapped = mapSpreadsheetRowToTawfeerRow(rec, sheetName);
              if (mapped.title) collectedRows.push(mapped);
            }
          }
        }
      }

      const parsed = parseTawfeerCatalogRows(
        collectedRows,
        10000 + existingCount,
        { allowZeroPrice: true }
      );
      if (parsed.length === 0) {
        throw new Error(
          'لم يتم العثور على أصناف صالحة داخل الملفات المختارة. تأكد من وجود عمود الصنف/المنتج.'
        );
      }

      const addedCount = onImportProducts(parsed);
      setSuccessMessage(
        addedCount > 0
          ? `تم استيراد ${formatPriceNumber(
              addedCount
            )} صنف جديد إلى بوابة التوفير هايبر بنجاح.`
          : `تمت قراءة ${formatPriceNumber(
              parsed.length
            )} صنف من الملفات، وجميعها مدمجة مسبقاً.`
      );

      window.setTimeout(() => {
        onClose();
      }, 950);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'تعذر قراءة الملفات. تأكد من اختيار ملف Excel (.xlsx / .xls) أو CSV أو JSON صالح.'
      );
    } finally {
      setIsSubmitting(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tawfeer-connect-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-gradient-to-l from-emerald-600/10 via-transparent to-transparent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShoppingCart className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="tawfeer-connect-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
              >
                بوابة تطبيق التوفير هايبر · Tawfeer Hyper
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                com.tawfeerhypertech.tawfeerhyper · المحفوظ:{' '}
                {formatPriceNumber(existingCount)} / ~24,000 صنف
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="إغلاق بوابة التوفير هايبر"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Store Status + Google Play App Link */}
        <div className="px-5 pt-4 space-y-3">
          <div className="p-3 rounded-xl bg-emerald-50/90 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-900 dark:text-emerald-200">
            <span>
              المحمّل حالياً:{' '}
              <strong className="tabular-nums">
                {formatPriceNumber(existingCount)}
              </strong>{' '}
              صنف (صفحات 1–64 المحفوظة)، بينما يضم التطبيق الكامل قرابة{' '}
              <strong className="tabular-nums">24,000</strong> صنف.
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={TAWFEER_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
              >
                <span>موقع tawfeerhyper.com</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={TAWFEER_PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
              >
                <span>تطبيق Google Play</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Portal Tab Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setTab('api');
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'api'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ربط API تطبيق التوفير</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('files');
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'files'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>استيراد ملفات (24,000 صنف)</span>
            </button>
          </div>
        </div>

        {/* Body */}
        {tab === 'api' ? (
          <form onSubmit={handleApiSubmit} className="p-5 space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAuthMode('direct')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'direct'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                جلب مباشر / رمز الجلسة
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'login'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                تسجيل الدخول بحساب التطبيق
              </button>
            </div>

            {authMode === 'login' ? (
              <>
                <div>
                  <label
                    htmlFor="tawfeer-identifier"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    البريد الإلكتروني أو رقم الجوال في تطبيق التوفير هايبر
                  </label>
                  <input
                    id="tawfeer-identifier"
                    type="text"
                    dir="ltr"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="77xxxxxxx أو name@example.com"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tawfeer-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    كلمة المرور
                  </label>
                  <input
                    id="tawfeer-password"
                    type="password"
                    dir="ltr"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </>
            ) : (
              <div>
                <label
                  htmlFor="tawfeer-token"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  رمز الجلسة Bearer Token (اختياري لكتالوج التطبيق العام)
                </label>
                <input
                  id="tawfeer-token"
                  type="text"
                  dir="ltr"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="اتركه فارغاً للجلب المباشر أو الصق Token التطبيق..."
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="tawfeer-cf-clearance"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                <KeyRound className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>قيمة cf_clearance من المتصفح (اختياري عند وجود حماية Cloudflare)</span>
              </label>
              <input
                id="tawfeer-cf-clearance"
                type="text"
                dir="ltr"
                value={cfClearance}
                onChange={(e) => setCfClearance(e.target.value)}
                placeholder="قيمة كوكي cf_clearance إن وجدت..."
                className="w-full h-9 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1520] border border-slate-200 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
              />
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 space-y-2 text-xs text-rose-800 dark:text-rose-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
                {isCloudflareBlocked && (
                  <button
                    type="button"
                    onClick={() => setTab('files')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>الانتقال لاستيراد ملفات الـ 24,000 صنف (Excel / JSON)</span>
                  </button>
                )}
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
                اتصال مشفّر بخادم tawfeerhyper.com فقط دون حفظ بيانات الدخول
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
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
                >
                  {isSubmitting && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>
                    {isSubmitting ? 'جاري الاتصال بالتطبيق...' : 'جلب أصناف التوفير'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-5 space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/json"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="w-full p-6 rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-500/5 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors flex flex-col items-center justify-center text-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              ) : (
                <Upload className="w-8 h-8 text-emerald-600" />
              )}
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                اختر ملفات Excel (.xlsx / .xls / .csv) أو JSON لأصناف التوفير هايبر
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
                يدعم استيراد دفعات كبيرة (24,000+ صنف) وعدة أوراق عمل بضغطة واحدة مع قراءة الصنف والوصف والسعر والباركود ورابط الصورة والمنتج.
              </span>
            </button>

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

            <div className="flex items-center justify-end pt-2 border-t border-slate-100 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer disabled:opacity-40"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
