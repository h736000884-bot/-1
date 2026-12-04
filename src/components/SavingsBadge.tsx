import { useState } from 'react';
import { Banknote } from 'lucide-react';
import { formatCurrency } from '../utils/formatPrice';

const YER_SAVINGS_ICON_SRC =
  '/assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg';

interface SavingsBadgeProps {
  amount: number;
  variant?: 'boxed' | 'inline';
  size?: 'sm' | 'md';
  className?: string;
}

export function SavingsBadge({
  amount,
  variant = 'boxed',
  size = 'sm',
  className = '',
}: SavingsBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (amount <= 0) return null;

  const iconSize = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';

  const iconNode = !imgFailed ? (
    <img
      src={YER_SAVINGS_ICON_SRC}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${iconSize} rounded-[3px] object-cover border border-emerald-600/30 dark:border-emerald-400/30 shrink-0`}
    />
  ) : (
    <Banknote className={`${iconSize} shrink-0`} aria-hidden="true" />
  );

  if (variant === 'inline') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums ${className}`}
      >
        {iconNode}
        <span>وفرت {formatCurrency(amount)}</span>
      </span>
    );
  }

  const paddingClass =
    size === 'md' ? 'px-2.5 py-1 text-xs rounded-lg' : 'px-2 py-0.5 text-[11px] rounded-md';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-400/10 border border-emerald-500/20 tabular-nums ${paddingClass} ${className}`}
    >
      {iconNode}
      <span>وفرت {formatCurrency(amount)}</span>
    </span>
  );
}
