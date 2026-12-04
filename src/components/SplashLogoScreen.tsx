import { useEffect, useState } from 'react';
import { ArrowLeft, Store } from 'lucide-react';

const BRAND_LOGO_URL =
  '/assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg';

export function SplashLogoScreen() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>('visible');
  const [imgFailed, setImgFailed] = useState(false);

  const handleEnterStore = () => {
    setPhase((current) => (current === 'visible' ? 'fading' : current));
  };

  useEffect(() => {
    if (phase !== 'visible') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnterStore();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'fading') return;
    const unmountTimer = window.setTimeout(() => {
      setPhase('done');
    }, 300);
    return () => window.clearTimeout(unmountTimer);
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="شاشة افتتاحية هايبر ون"
      className={`fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center p-6 transition-opacity duration-300 select-none bg-[#45C3D4] ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle bottom skyline silhouettes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-36 sm:h-48 text-[#36B0C1]/70"
      >
        <path
          fill="currentColor"
          d="M0,240 L0,185 L85,185 L85,140 L165,140 L165,175 L250,175 L250,150 L325,150 L325,195 L460,195 L460,165 L520,165 L520,130 L610,120 L610,160 L660,160 L660,132 L765,112 L765,175 L845,175 L845,148 L920,148 L920,185 L1080,185 L1080,155 L1170,155 L1170,135 L1265,135 L1265,175 L1440,175 L1440,240 Z"
        />
      </svg>

      {/* Left landmark tower silhouette (Aden / modern tower motif) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 560"
        className="pointer-events-none absolute left-0 bottom-0 h-[62vh] sm:h-[72vh] w-auto opacity-95"
      >
        {/* Spire */}
        <rect x="44" y="34" width="6" height="58" fill="#187E8C" />
        <circle cx="47" cy="28" r="8" fill="#6BE6F4" stroke="#187E8C" strokeWidth="3" />
        {/* Cupola */}
        <path d="M24,116 C24,96 70,96 70,116 Z" fill="#6BE6F4" stroke="#187E8C" strokeWidth="3" />
        <rect x="20" y="116" width="54" height="16" rx="4" fill="#2CA3B4" stroke="#187E8C" strokeWidth="3" />
        {/* Observation Sphere */}
        <ellipse cx="47" cy="184" rx="56" ry="54" fill="#68E3F2" stroke="#187E8C" strokeWidth="3.5" />
        <path d="M-8,184 Q47,200 102,184 L99,202 Q47,218 -5,202 Z" fill="#136A77" />
        <rect x="2" y="182" width="18" height="14" rx="2" fill="#238896" />
        <rect x="28" y="185" width="24" height="14" rx="2" fill="#238896" />
        <rect x="60" y="185" width="22" height="14" rx="2" fill="#238896" />
        {/* Tapered Shaft */}
        <polygon
          points="16,232 78,232 104,560 -10,560"
          fill="#6BE6F4"
          stroke="#187E8C"
          strokeWidth="3.5"
        />
        <polygon points="56,232 78,232 104,560 72,560" fill="#32B4C5" />
        {/* Vertical Windows */}
        <rect x="33" y="275" width="12" height="44" rx="2" fill="#136A77" />
        <rect x="31" y="365" width="14" height="52" rx="2" fill="#136A77" />
        <rect x="28" y="460" width="16" height="58" rx="2" fill="#136A77" />
      </svg>

      {/* Right traditional Yemeni tower house silhouette (Sana'a / Zabid motif) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 280 620"
        className="pointer-events-none absolute right-0 bottom-0 h-[66vh] sm:h-[76vh] w-auto opacity-95"
      >
        {/* Roof crenellations */}
        <path
          d="M95,70 L95,48 Q106,36 117,48 L117,70 L132,70 L132,45 Q145,32 158,45 L158,70 L175,70 L175,45 Q188,32 201,45 L201,70 L280,70 L280,620 L75,620 L75,110 Z"
          fill="#5CDCEE"
          stroke="#136A77"
          strokeWidth="3.5"
        />
        {/* Side shadow facade */}
        <polygon points="75,110 155,70 155,620 75,620" fill="#229EB0" stroke="#136A77" strokeWidth="3" />
        {/* Upper Mashrabiya Balcony */}
        <g>
          <rect x="148" y="135" width="110" height="86" rx="3" fill="#74EAF7" stroke="#136A77" strokeWidth="3" />
          <rect x="160" y="147" width="20" height="30" fill="#136A77" />
          <rect x="188" y="147" width="20" height="30" fill="#136A77" />
          <rect x="216" y="147" width="20" height="30" fill="#136A77" />
          <rect x="155" y="190" width="96" height="22" fill="#2CA3B4" stroke="#136A77" strokeWidth="2.5" />
          {/* Wooden corbels */}
          <path d="M156,221 Q156,242 174,244 L174,221 Z" fill="#136A77" />
          <path d="M186,221 Q186,242 204,244 L204,221 Z" fill="#136A77" />
          <path d="M216,221 Q216,242 234,244 L234,221 Z" fill="#136A77" />
        </g>
        {/* Middle Arched Windows */}
        <g fill="#136A77">
          <path d="M92,165 Q104,148 116,165 L116,205 L92,205 Z" />
          <path d="M92,290 Q104,273 116,290 L116,330 L92,330 Z" />
          <path d="M92,430 Q104,413 116,430 L116,470 L92,470 Z" />
        </g>
        {/* Lower Mashrabiya Balcony */}
        <g>
          <rect x="148" y="340" width="110" height="86" rx="3" fill="#74EAF7" stroke="#136A77" strokeWidth="3" />
          <rect x="160" y="352" width="20" height="30" fill="#136A77" />
          <rect x="188" y="352" width="20" height="30" fill="#136A77" />
          <rect x="216" y="352" width="20" height="30" fill="#136A77" />
          <rect x="155" y="395" width="96" height="22" fill="#2CA3B4" stroke="#136A77" strokeWidth="2.5" />
          <path d="M156,426 Q156,447 174,449 L174,426 Z" fill="#136A77" />
          <path d="M186,426 Q186,447 204,449 L204,426 Z" fill="#136A77" />
          <path d="M216,426 Q216,447 234,449 L234,426 Z" fill="#136A77" />
        </g>
        {/* Ground level balcony */}
        <g>
          <rect x="148" y="510" width="110" height="86" rx="3" fill="#74EAF7" stroke="#136A77" strokeWidth="3" />
          <rect x="160" y="522" width="20" height="30" fill="#136A77" />
          <rect x="188" y="522" width="20" height="30" fill="#136A77" />
          <rect x="216" y="522" width="20" height="30" fill="#136A77" />
        </g>
      </svg>

      {/* Center Brand Identity & Active Enter Store Button */}
      <div
        className={`relative z-10 flex flex-col items-center text-center max-w-md w-full transition-transform duration-300 ${
          phase === 'fading' ? 'scale-95' : 'scale-100'
        }`}
      >
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-white/80 bg-[#f2dfc7] shadow-xl mb-5">
          {!imgFailed ? (
            <img
              src={BRAND_LOGO_URL}
              alt="شعار هايبر ون"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#0B3942] font-display text-xl font-bold">
              هايبر ون
            </div>
          )}
        </div>

        <h1 className="font-display text-5xl sm:text-6xl font-bold text-white drop-shadow-sm tracking-tight leading-tight">
          هايبر ون
        </h1>
        <p className="font-display text-lg sm:text-xl font-semibold text-white/95 mt-1">
          مقاضيك اليومية بأسعار الجملة
        </p>

        <button
          type="button"
          onClick={handleEnterStore}
          autoFocus
          className="mt-9 inline-flex items-center justify-center gap-2.5 h-12 px-8 rounded-xl bg-white hover:bg-[#F0FDFF] text-[#0D5B67] text-sm sm:text-base font-bold shadow-xl transition-all active:scale-95 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>دخول المتجر</span>
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
