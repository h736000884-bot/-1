import {
  Home,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  UserRound,
} from 'lucide-react';

export type BottomNavTab = 'home' | 'categories' | 'recipes' | 'cart' | 'account';

interface MobileBottomNavProps {
  activeTab: BottomNavTab;
  cartCount: number;
  onSelectHome: () => void;
  onSelectCategories: () => void;
  onSelectRecipes: () => void;
  onOpenCart: () => void;
  onSelectAccount: () => void;
}

export function MobileBottomNav({
  activeTab,
  cartCount,
  onSelectHome,
  onSelectCategories,
  onSelectRecipes,
  onOpenCart,
  onSelectAccount,
}: MobileBottomNavProps) {
  return (
    <div className="fixed bottom-3 inset-x-3 z-40 pointer-events-none flex justify-center">
      <nav
        aria-label="شريط التنقل السفلي"
        className="pointer-events-auto w-full max-w-md h-16 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-slate-200/90 dark:border-white/15 rounded-[28px] shadow-[0_10px_30px_rgba(15,23,42,0.12)] px-3 flex items-center justify-between gap-1"
      >
        {/* 1. الرئيسية */}
        <button
          type="button"
          onClick={onSelectHome}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl transition-colors cursor-pointer ${
            activeTab === 'home'
              ? 'text-slate-900 dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <span
            className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 'home'
                ? 'bg-[#E5F4FA] dark:bg-[var(--brand-soft)] text-slate-900 dark:text-[var(--brand-ink)]'
                : ''
            }`}
          >
            <Home className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span className="text-[11px] leading-none">الرئيسية</span>
        </button>

        {/* 2. الأقسام */}
        <button
          type="button"
          onClick={onSelectCategories}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl transition-colors cursor-pointer ${
            activeTab === 'categories'
              ? 'text-slate-900 dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <span
            className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 'categories'
                ? 'bg-[#E5F4FA] dark:bg-[var(--brand-soft)] text-slate-900 dark:text-[var(--brand-ink)]'
                : ''
            }`}
          >
            <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span className="text-[11px] leading-none">الأقسام</span>
        </button>

        {/* 3. Center Luminous Orb (الطبخات والمميزة) */}
        <div className="px-1 flex items-center justify-center shrink-0">
          <button
            type="button"
            onClick={onSelectRecipes}
            title="الطبخات والوصفات"
            aria-label="الطبخات والوصفات"
            className="-mt-4 w-14 h-14 rounded-full flex items-center justify-center border-2 border-white dark:border-[#1E293B] shadow-[0_8px_20px_rgba(79,165,255,0.4)] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              background:
                'radial-gradient(circle at 32% 30%, #EFF9FF 0%, #A9DBFF 48%, #9EC1FF 100%)',
            }}
          >
            <Sparkles
              className="w-6 h-6 text-[#5B8DEF] fill-[#7BB4FF]/40"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* 4. السلة */}
        <button
          type="button"
          onClick={onOpenCart}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl transition-colors cursor-pointer ${
            activeTab === 'cart'
              ? 'text-slate-900 dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <span
            className={`relative w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 'cart'
                ? 'bg-[#E5F4FA] dark:bg-[var(--brand-soft)] text-slate-900 dark:text-[var(--brand-ink)]'
                : ''
            }`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -left-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[11px] leading-none">السلة</span>
        </button>

        {/* 5. حسابي */}
        <button
          type="button"
          onClick={onSelectAccount}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl transition-colors cursor-pointer ${
            activeTab === 'account'
              ? 'text-slate-900 dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <span
            className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 'account'
                ? 'bg-[#E5F4FA] dark:bg-[var(--brand-soft)] text-slate-900 dark:text-[var(--brand-ink)]'
                : ''
            }`}
          >
            <UserRound className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span className="text-[11px] leading-none">حسابي</span>
        </button>
      </nav>
    </div>
  );
}
