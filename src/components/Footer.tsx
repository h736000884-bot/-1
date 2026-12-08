import { CollectionTab } from '../types';
import { isNativeApkRuntime } from '../utils/yemenOffersDirect';
import { PolicyTopicId } from './InfoPolicyModal';

interface FooterProps {
  onSelectCollection: (col: CollectionTab) => void;
  onOpenPolicy: (topic: PolicyTopicId) => void;
}

export function Footer({ onSelectCollection, onOpenPolicy }: FooterProps) {
  const handleJumpCollection = (col: CollectionTab) => {
    onSelectCollection(col);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-white dark:bg-[#0F1520] border-t border-slate-200 dark:border-white/10 py-12 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200 dark:border-white/10">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg"
                alt="شعار هايبر ون"
                className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
              />
              <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
                كتالوج أصناف سليمان بلس
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed max-w-sm">
              مستودع متكامل لأصناف تطبيق سليمان بلس (sulimanplus.com) يضم أقسام هايبر ومول ومذاق مع الوصف والسعر بالريال اليمني وروابط الصور المباشرة وإمكانية النسخ والتصدير.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              أقسام التسوق السريعة
            </h3>
            <ul className="grid grid-cols-2 gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => handleJumpCollection('featured')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  منتجات مميزة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleJumpCollection('best-selling')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  الأكثر مبيعاً
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleJumpCollection('latest')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  أحدث المنتجات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleJumpCollection('top-rated')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  الأعلى تقييماً
                </button>
              </li>
              <li>
                <a
                  href="#bundles"
                  className="hover:text-[var(--brand-ink)] transition-colors"
                >
                  بوكسات التوفير
                </a>
              </li>
              <li>
                <a
                  href="#recipes"
                  className="hover:text-[var(--brand-ink)] transition-colors"
                >
                  الطبخات ومحتوياتها
                </a>
              </li>
              <li>
                <a
                  href="#tracking"
                  className="hover:text-[var(--brand-ink)] transition-colors"
                >
                  تتبع الطلب
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              خدمة العملاء والسياسات
            </h3>
            <ul className="grid grid-cols-2 gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('about')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  من نحن
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('faq')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  الأسئلة الشائعة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('shipping')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  سياسة الشحن
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('returns')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  الاسترداد والإرجاع
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[var(--brand-ink)] transition-colors cursor-pointer"
                >
                  الشروط والخصوصية
                </button>
              </li>
              {!isNativeApkRuntime() && (
                <li>
                  <a
                    href="/downloads/hyper-one.apk"
                    download="hyper-one.apk"
                    className="text-[var(--brand-ink)] font-semibold hover:underline"
                  >
                    تطبيق أندرويد (APK)
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500">
          <p>© {new Date().getFullYear()} هايبر ون. جميع الحقوق محفوظة.</p>
          <p>تسوق ذكي · أسعار بالريال اليمني</p>
        </div>
      </div>
    </footer>
  );
}
