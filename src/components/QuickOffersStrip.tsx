import {
  ArrowLeft,
  CalendarDays,
  ClipboardCheck,
  Phone,
  ShoppingBag,
} from 'lucide-react';

export type QuickOfferMode = 'weekly' | 'monthly' | 'store' | null;

interface QuickOffersStripProps {
  activeMode: QuickOfferMode;
  onSelectWeekly: () => void;
  onSelectMonthly: () => void;
  onSelectStoreOffers: () => void;
  onOpenContact: () => void;
}

export function QuickOffersStrip({
  activeMode,
  onSelectWeekly,
  onSelectMonthly,
  onSelectStoreOffers,
  onOpenContact,
}: QuickOffersStripProps) {
  const cards = [
    {
      id: 'weekly' as const,
      title: 'العروض الأسبوعية',
      subtitle: 'خصومات تصل إلى 50%',
      badge: '7 أيام',
      badgeClass:
        'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
      iconBoxClass:
        'bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-300',
      haloClass: 'bg-amber-100/60 dark:bg-amber-500/10',
      Icon: CalendarDays,
      onClick: onSelectWeekly,
      isActive: activeMode === 'weekly',
    },
    {
      id: 'monthly' as const,
      title: 'العروض الشهرية',
      subtitle: 'أفضل عروض الشهر',
      badge: '30 يوم',
      badgeClass:
        'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      iconBoxClass:
        'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
      haloClass: 'bg-emerald-100/60 dark:bg-emerald-500/10',
      Icon: ClipboardCheck,
      onClick: onSelectMonthly,
      isActive: activeMode === 'monthly',
    },
    {
      id: 'store' as const,
      title: 'عروض المتجر',
      subtitle: 'تخفيضات يومية مختارة',
      badge: undefined,
      badgeClass: '',
      iconBoxClass:
        'bg-teal-50 dark:bg-teal-500/15 text-teal-600 dark:text-teal-300',
      haloClass: 'bg-teal-100/60 dark:bg-teal-500/10',
      Icon: ShoppingBag,
      onClick: onSelectStoreOffers,
      isActive: activeMode === 'store',
    },
    {
      id: 'contact' as const,
      title: 'تواصل معنا',
      subtitle: 'نحن هنا لمساعدتك',
      badge: undefined,
      badgeClass: '',
      iconBoxClass:
        'bg-rose-50 dark:bg-rose-500/15 text-rose-500 dark:text-rose-300',
      haloClass: 'bg-rose-100/60 dark:bg-rose-500/10',
      Icon: Phone,
      onClick: onOpenContact,
      isActive: false,
    },
  ];

  return (
    <section aria-label="اختصارات العروض والتواصل" className="pb-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
          {cards.map((card) => {
            const IconComponent = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                aria-pressed={card.id === 'contact' ? undefined : card.isActive}
                className={`group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white dark:bg-[#111827] border p-2 sm:p-3 text-center shadow-xs transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between min-w-0 ${
                  card.isActive
                    ? 'border-[#149B8C] ring-2 ring-[#149B8C]/20'
                    : 'border-slate-200/80 dark:border-white/10'
                }`}
              >
                {/* Decorative top-right soft corner circle */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-10 h-10 sm:w-14 sm:h-14 rounded-full ${card.haloClass}`}
                />

                {/* Top row: Icon box on right + Optional duration badge */}
                <div className="relative flex items-center justify-between gap-1 mb-1.5 sm:mb-2">
                  <div
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${card.iconBoxClass}`}
                  >
                    <IconComponent
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                      aria-hidden="true"
                    />
                  </div>

                  {card.badge && (
                    <span
                      className={`px-1.5 py-0.5 sm:px-2 rounded-full text-[9px] sm:text-[10px] font-bold whitespace-nowrap leading-none ${card.badgeClass}`}
                    >
                      {card.badge}
                    </span>
                  )}
                </div>

                {/* Center title & subtitle */}
                <div className="relative">
                  <h3 className="font-display text-[11px] sm:text-sm font-bold text-slate-900 dark:text-white leading-tight line-clamp-2">
                    {card.title}
                  </h3>
                  <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    {card.subtitle}
                  </p>
                </div>

                {/* Bottom-left circular arrow button (RTL end) */}
                <div className="relative mt-1.5 sm:mt-2 flex justify-end">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#E8F8F5] dark:bg-teal-500/15 text-[#0E9F8E] dark:text-teal-300 flex items-center justify-center group-hover:bg-[#0E9F8E] group-hover:text-white transition-colors">
                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
