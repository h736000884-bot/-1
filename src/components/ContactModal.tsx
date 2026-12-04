import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  X,
} from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultNeighborhood: string;
}

export function ContactModal({
  isOpen,
  onClose,
  defaultNeighborhood,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setPhone('');
    setMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold text-rose-500 mb-1">
              خدمة عملاء هايبر ون
            </p>
            <h2
              id="contact-modal-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              تواصل معنا — نحن هنا لمساعدتك
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التواصل"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct support channels */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-4">
          <a
            href="tel:8004400"
            className="p-3 rounded-xl bg-[#F4F6F9] dark:bg-[#161F2E] border border-slate-200/80 dark:border-white/10 hover:border-[var(--brand)] transition-colors text-right"
          >
            <Phone
              className="w-4 h-4 text-rose-500 mb-1.5"
              aria-hidden="true"
            />
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              الرقم الموحد
            </span>
            <span className="block text-xs font-bold font-mono text-slate-900 dark:text-white mt-0.5 tabular-nums">
              800-4400
            </span>
          </a>

          <div className="p-3 rounded-xl bg-[#F4F6F9] dark:bg-[#161F2E] border border-slate-200/80 dark:border-white/10 text-right">
            <Clock
              className="w-4 h-4 text-[#3474F4] mb-1.5"
              aria-hidden="true"
            />
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              ساعات العمل
            </span>
            <span className="block text-xs font-bold text-slate-900 dark:text-white mt-0.5">
              يومياً 8 ص – 11 م
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#F4F6F9] dark:bg-[#161F2E] border border-slate-200/80 dark:border-white/10 text-right">
            <MapPin
              className="w-4 h-4 text-emerald-600 mb-1.5"
              aria-hidden="true"
            />
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              منطقتك الحالية
            </span>
            <span className="block text-xs font-bold text-slate-900 dark:text-white mt-0.5 truncate">
              {defaultNeighborhood}
            </span>
          </div>
        </div>

        {submitted ? (
          <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-center space-y-2.5">
            <CheckCircle2
              className="w-9 h-9 text-emerald-600 dark:text-emerald-400 mx-auto"
              aria-hidden="true"
            />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              تم استلام رسالتك بنجاح
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              شكراً لتواصلك مع هايبر ون يا {name}، سيتواصل معك فريق الدعم على الرقم{' '}
              <span className="font-mono font-bold">{phone}</span> في أقرب وقت.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-2 px-5 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <MessageSquare
                className="w-3.5 h-3.5 text-[var(--brand-ink)]"
                aria-hidden="true"
              />
              <span>أرسل استفسارك أو طلبك الخاص</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  الاسم
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full h-10 px-3 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  رقم الجوال
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="77xxxxxxx"
                  className="w-full h-10 px-3 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                الرسالة
              </label>
              <textarea
                id="contact-message"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب استفسارك حول طلبك أو أي منتج..."
                className="w-full p-3 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 h-10 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 h-10 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إرسال الرسالة</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
