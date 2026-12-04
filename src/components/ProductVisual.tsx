import { useState } from 'react';
import { Package } from 'lucide-react';
import { SvgMotif } from '../types';

interface ProductVisualProps {
  image?: string;
  svgMotif?: SvgMotif;
  alt: string;
  className?: string;
  fit?: 'contain' | 'cover';
}

function MotifArtwork({ motif }: { motif: SvgMotif }) {
  switch (motif) {
    case 'chocolate':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="56" ry="9" fill="#CBD5E1" opacity="0.5" />
          <rect x="66" y="40" width="108" height="104" rx="10" fill="#451A03" />
          <rect x="74" y="48" width="28" height="26" rx="4" fill="#78350F" />
          <rect x="106" y="48" width="28" height="26" rx="4" fill="#78350F" />
          <rect x="138" y="48" width="28" height="26" rx="4" fill="#78350F" />
          <rect x="74" y="78" width="28" height="26" rx="4" fill="#78350F" />
          <rect x="106" y="78" width="28" height="26" rx="4" fill="#78350F" />
          <rect x="138" y="78" width="28" height="26" rx="4" fill="#78350F" />
          <path d="M62 96h116v52a8 8 0 0 1-8 8H70a8 8 0 0 1-8-8V96z" fill="#047857" />
          <rect x="86" y="112" width="68" height="18" rx="4" fill="#FFFFFF" opacity="0.92" />
        </svg>
      );
    case 'biscuit':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="58" ry="9" fill="#CBD5E1" opacity="0.5" />
          <circle cx="102" cy="96" r="36" fill="#D97706" />
          <circle cx="102" cy="96" r="28" fill="#F59E0B" opacity="0.65" />
          <circle cx="144" cy="108" r="34" fill="#B45309" />
          <circle cx="144" cy="108" r="26" fill="#FBBF24" opacity="0.65" />
          <circle cx="92" cy="86" r="3" fill="#78350F" />
          <circle cx="110" cy="86" r="3" fill="#78350F" />
          <circle cx="102" cy="102" r="3" fill="#78350F" />
          <circle cx="136" cy="102" r="3" fill="#78350F" />
          <circle cx="152" cy="104" r="3" fill="#78350F" />
          <circle cx="144" cy="118" r="3" fill="#78350F" />
        </svg>
      );
    case 'chips':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="54" ry="9" fill="#CBD5E1" opacity="0.5" />
          <path d="M78 38h84l10 18-6 86a8 8 0 0 1-8 8H82a8 8 0 0 1-8-8L68 56l10-18z" fill="#DC2626" />
          <rect x="76" y="34" width="88" height="10" rx="4" fill="#991B1B" />
          <circle cx="120" cy="94" r="28" fill="#FBBF24" />
          <ellipse cx="120" cy="94" rx="18" ry="12" fill="#FEF08A" />
          <rect x="92" y="130" width="56" height="8" rx="4" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    case 'nuts':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="60" ry="9" fill="#CBD5E1" opacity="0.5" />
          <path d="M62 96h116c0 30-24 52-58 52s-58-22-58-52z" fill="#1E293B" />
          <ellipse cx="94" cy="90" rx="16" ry="11" fill="#D97706" transform="rotate(-18 94 90)" />
          <ellipse cx="122" cy="84" rx="15" ry="11" fill="#92400E" transform="rotate(14 122 84)" />
          <ellipse cx="146" cy="90" rx="16" ry="10" fill="#B45309" transform="rotate(22 146 90)" />
          <circle cx="108" cy="76" r="10" fill="#F59E0B" />
          <circle cx="134" cy="74" r="9" fill="#65A30D" />
        </svg>
      );
    case 'candy':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="56" ry="9" fill="#CBD5E1" opacity="0.5" />
          <path d="M58 84l24 14-24 14V84z" fill="#047857" />
          <path d="M182 84l-24 14 24 14V84z" fill="#047857" />
          <rect x="80" y="72" width="80" height="52" rx="26" fill="#10B981" />
          <circle cx="106" cy="98" r="10" fill="#FFFFFF" opacity="0.85" />
          <circle cx="134" cy="98" r="10" fill="#FDE68A" opacity="0.95" />
        </svg>
      );
    case 'olive-oil':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="46" ry="9" fill="#CBD5E1" opacity="0.5" />
          <rect x="106" y="24" width="28" height="14" rx="3" fill="#B45309" />
          <path d="M108 38h24v20l18 22v68a10 10 0 0 1-10 10h-40a10 10 0 0 1-10-10V80l18-22V38z" fill="#A3B146" opacity="0.92" />
          <path d="M98 85h44v46H98z" fill="#FAFAF9" />
          <circle cx="120" cy="108" r="10" fill="#047857" opacity="0.18" />
          <path d="M120 100c4 4 4 12 0 16-4-4-4-12 0-16z" fill="#047857" />
        </svg>
      );
    case 'honey':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="48" ry="9" fill="#CBD5E1" opacity="0.5" />
          <rect x="86" y="42" width="68" height="16" rx="4" fill="#92400E" />
          <rect x="78" y="58" width="84" height="94" rx="16" fill="#D97706" />
          <rect x="86" y="66" width="68" height="78" rx="10" fill="#F59E0B" opacity="0.5" />
          <rect x="88" y="84" width="64" height="42" rx="4" fill="#FFFFFF" />
          <path d="M120 94l8 5v9l-8 5-8-5v-9l8-5z" fill="#D97706" opacity="0.85" />
        </svg>
      );
    case 'avocado':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="56" ry="9" fill="#CBD5E1" opacity="0.5" />
          <path d="M92 38c14 0 26 24 28 52 2 28-10 54-28 54s-30-26-28-54c2-28 14-52 28-52z" fill="#14532D" />
          <path d="M148 44c14 0 26 24 28 50 2 26-10 50-28 50s-30-24-28-50c2-26 14-50 28-50z" fill="#166534" />
          <path d="M148 52c10 0 18 18 20 40 2 22-8 42-20 42s-22-20-20-42c2-22 10-40 20-40z" fill="#BEF264" />
          <circle cx="148" cy="108" r="15" fill="#78350F" />
        </svg>
      );
    case 'dates':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="58" ry="9" fill="#CBD5E1" opacity="0.5" />
          <rect x="64" y="64" width="112" height="84" rx="10" fill="#78350F" />
          <rect x="72" y="72" width="96" height="68" rx="6" fill="#92400E" />
          <ellipse cx="96" cy="96" rx="14" ry="9" fill="#451A03" />
          <ellipse cx="122" cy="94" rx="14" ry="9" fill="#451A03" />
          <ellipse cx="146" cy="98" rx="14" ry="9" fill="#451A03" />
          <ellipse cx="106" cy="116" rx="14" ry="9" fill="#451A03" />
          <ellipse cx="134" cy="116" rx="14" ry="9" fill="#451A03" />
          <rect x="86" y="54" width="68" height="14" rx="4" fill="#D97706" />
        </svg>
      );
    case 'yogurt':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="50" ry="9" fill="#CBD5E1" opacity="0.5" />
          <path d="M76 58h88l-10 88a8 8 0 0 1-8 7H94a8 8 0 0 1-8-7L76 58z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="70" y="44" width="100" height="16" rx="6" fill="#047857" />
          <rect x="92" y="84" width="56" height="36" rx="6" fill="#ECFDF5" />
          <circle cx="120" cy="102" r="9" fill="#047857" opacity="0.7" />
        </svg>
      );
    case 'sparkling-water':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="58" ry="9" fill="#CBD5E1" opacity="0.5" />
          <g transform="translate(-22, 0)">
            <rect x="96" y="28" width="16" height="10" rx="2" fill="#0F172A" />
            <path d="M97 38h14l8 24v84a6 6 0 0 1-6 6H95a6 6 0 0 1-6-6V62l8-24z" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="2" />
            <rect x="91" y="84" width="26" height="38" fill="#FFFFFF" />
          </g>
          <g transform="translate(22, 4)">
            <rect x="116" y="28" width="16" height="10" rx="2" fill="#0F172A" />
            <path d="M117 38h14l8 24v84a6 6 0 0 1-6 6h-18a6 6 0 0 1-6-6V62l8-24z" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2" />
            <rect x="111" y="84" width="26" height="38" fill="#FFFFFF" />
            <circle cx="124" cy="103" r="6" fill="#047857" />
          </g>
        </svg>
      );
    case 'apples':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="58" ry="9" fill="#CBD5E1" opacity="0.5" />
          <circle cx="96" cy="106" r="34" fill="#DC2626" />
          <circle cx="144" cy="108" r="32" fill="#EF4444" />
          <path d="M96 72c0-10 4-16 8-18" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M144 76c0-10 4-16 8-18" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M100 62c10-6 20-4 22 4-10 6-18 4-22-4z" fill="#15803D" />
        </svg>
      );
    case 'pasta':
      return (
        <svg viewBox="0 0 240 180" className="w-40 h-32" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="52" ry="9" fill="#CBD5E1" opacity="0.5" />
          <rect x="78" y="38" width="84" height="110" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <rect x="90" y="60" width="60" height="62" rx="4" fill="#FFFFFF" />
          <rect x="102" y="76" width="36" height="8" rx="4" fill="#047857" />
          <rect x="98" y="92" width="44" height="6" rx="3" fill="#94A3B8" />
          <rect x="104" y="104" width="32" height="6" rx="3" fill="#CBD5E1" />
        </svg>
      );
    default:
      return (
        <div className="flex flex-col items-center justify-center text-slate-400">
          <Package className="w-10 h-10 stroke-[1.5]" />
        </div>
      );
  }
}

export function ProductVisual({
  image,
  svgMotif,
  alt,
  className = '',
  fit = 'contain',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    const isRemoteThumbnail = image.startsWith('http');
    const useContain = fit === 'contain' || isRemoteThumbnail;

    return (
      <div
        className={`relative overflow-hidden ${
          useContain ? 'bg-white' : 'bg-[#EEF1F4] dark:bg-[#161F2E]'
        } ${className}`}
      >
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`w-full h-full transition-transform duration-200 group-hover:scale-[1.03] ${
            useContain ? 'object-contain p-3' : 'object-cover'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#EEF1F4] dark:bg-[#161F2E] flex items-center justify-center ${className}`}
      role="img"
      aria-label={alt}
    >
      {svgMotif ? (
        <MotifArtwork motif={svgMotif} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400 p-6 text-center">
          <Package className="w-9 h-9 stroke-[1.5]" />
          <span className="text-xs font-medium">{alt}</span>
        </div>
      )}
    </div>
  );
}
