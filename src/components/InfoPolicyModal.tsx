import { useEffect } from 'react';
import { X } from 'lucide-react';

export type PolicyTopicId =
  | 'about'
  | 'faq'
  | 'shipping'
  | 'returns'
  | 'terms';

interface PolicyContent {
  title: string;
  subtitle: string;
  paragraphs: string[];
}

const POLICY_DETAILS: Record<PolicyTopicId, PolicyContent> = {
  about: {
    title: 'من نحن',
    subtitle: 'متجر هايبر ون للتسوق الذكي والمقاضي',
    paragraphs: [
      'يوفر متجر هايبر ون تجربة تسوق إلكترونية متكاملة تربط احتياجات الأسرة اليومية من الحلويات، الشوكولاتة، البسكويت، المكسرات، والمقرمشات بأسعار تنافسية مباشرة بالريال اليمني.',
      'نعتمد على فهرسة واضحة تشمل اسم المنتج الدقيق، السعر المحدث، ورقم الباركود لتسهيل المقارنة والطلب السريع.',
    ],
  },
  faq: {
    title: 'الأسئلة الشائعة',
    subtitle: 'إجابات سريعة حول الطلبات والتوصيل',
    paragraphs: [
      'كيف أبحث عن منتج محدد؟ يمكنك البحث باسم المنتج أو إدخال رقم الباركود مباشرة في خانة البحث أو الشريط الجانبي.',
      'متى يكون التوصيل مجانياً؟ عند تجاوز قيمة الطلب 10,000 ر.ي بعد الخصم يصبح التوصيل مجانياً تلقائياً.',
      'هل يمكن تعديل أو إعادة طلب فاتورة سابقة؟ نعم، من قسم تتبع الطلب يمكنك الضغط على زر إعادة طلب نفس المقاضي لإضافة كافة الأصناف للسلة فوراً.',
    ],
  },
  shipping: {
    title: 'سياسة الشحن والتوصيل',
    subtitle: 'نوافذ توصيل مجدولة بدقة',
    paragraphs: [
      'تغطي خدمة التوصيل المجدول الأحياء الرئيسية خلال نوافذ زمنية مدتها ساعتان يختارها العميل عند إتمام الطلب.',
      'رسوم التوصيل القياسية 1,000 ر.ي، وتصبح مجانية بالكامل للطلبات التي تبلغ 10,000 ر.ي فأكثر.',
    ],
  },
  returns: {
    title: 'سياسة الاسترداد والإرجاع',
    subtitle: 'ضمان جودة الأصناف وتاريخ الصلاحية',
    paragraphs: [
      'نضمن وصول كافة المنتجات بتغليف سليم وتواريخ صلاحية حديثة ومطابقة تماماً للطلب.',
      'في حال وجود أي صنف تالف أو غير مطابق للمواصفات أو الباركود، يحق للعميل استبداله أو استرداد قيمته فوراً عند الاستلام أو خلال 24 ساعة.',
    ],
  },
  terms: {
    title: 'الشروط والأحكام والخصوصية',
    subtitle: 'شفافية التسعير وحماية بيانات العملاء',
    paragraphs: [
      'جميع الأسعار معروضة بوضوح بالريال اليمني وتشمل تفاصيل الوزن أو العبوة الموضحة في صفحة المنتج.',
      'تُستخدم بيانات الاسم ورقم الهاتف والعنوان حصراً لتأكيد الطلب وتوصيله عبر المندوب ولا تُشارك مع أي طرف خارجي.',
    ],
  },
};

interface InfoPolicyModalProps {
  topic: PolicyTopicId | null;
  onClose: () => void;
}

export function InfoPolicyModal({ topic, onClose }: InfoPolicyModalProps) {
  useEffect(() => {
    if (!topic) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [topic, onClose]);

  if (!topic) return null;

  const content = POLICY_DETAILS[topic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <p className="text-xs font-medium text-[var(--brand-ink)] mb-1">
              {content.subtitle}
            </p>
            <h2
              id="policy-modal-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {content.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            حسناً
          </button>
        </div>
      </div>
    </div>
  );
}
