import { useState } from 'react';
import { VisualKind } from '../types';

interface ProductVisualProps {
  visualKind: VisualKind;
  imageUrl?: string;
  alt: string;
  className?: string;
}

export function ProductVisual({ visualKind, imageUrl, alt, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (visualKind === 'photo' && imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center bg-gradient-to-b from-slate-100 to-slate-200/70 p-4 select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      <StudioVectorIllustration kind={visualKind} />
    </div>
  );
}

function StudioVectorIllustration({ kind }: { kind: VisualKind }) {
  switch (kind) {
    case 'smartphone':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <defs>
            <linearGradient id="phoneBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
            <linearGradient id="phoneScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect x="42" y="12" width="46" height="114" rx="9" fill="url(#phoneBody)" />
          <rect x="47" y="18" width="16" height="24" rx="5" fill="#4C1D95" />
          <circle cx="53" cy="25" r="3.5" fill="#0F172A" stroke="#A78BFA" strokeWidth="1" />
          <circle cx="53" cy="35" r="3.5" fill="#0F172A" stroke="#A78BFA" strokeWidth="1" />
          <circle cx="60" cy="30" r="2.8" fill="#0F172A" stroke="#A78BFA" strokeWidth="1" />
          <rect x="74" y="14" width="48" height="114" rx="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="77.5" y="18" width="41" height="106" rx="6.5" fill="url(#phoneScreen)" />
          <rect x="91" y="21" width="14" height="3.5" rx="1.75" fill="#0F172A" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <rect x="44" y="42" width="72" height="70" rx="22" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          <path d="M44 64 H116" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="66" y="46" width="28" height="22" rx="10" fill="#F1F5F9" />
          <circle cx="80" cy="84" r="2.5" fill="#10B981" />
          <path d="M58 58 C58 34, 72 32, 74 44 L74 68 C74 72, 68 72, 68 68 L68 54 C62 56, 58 60, 58 58Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M102 58 C102 34, 88 32, 86 44 L86 68 C86 72, 92 72, 92 68 L92 54 C98 56, 102 60, 102 58Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <ellipse cx="64" cy="40" rx="5" ry="4" fill="#334155" />
          <ellipse cx="96" cy="40" rx="5" ry="4" fill="#334155" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <defs>
            <linearGradient id="macScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="60%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <rect x="26" y="24" width="108" height="72" rx="6" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <rect x="31" y="29" width="98" height="62" rx="3" fill="url(#macScreen)" />
          <path d="M14 98 H146 L138 108 H22 L14 98Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" />
          <rect x="66" y="98" width="28" height="3" rx="1.5" fill="#94A3B8" />
        </svg>
      );
    case 'gaming':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <path
            d="M42 52 C30 52, 22 72, 24 94 C25 104, 34 106, 42 96 L52 84 H108 L118 96 C126 106, 135 104, 136 94 C138 72, 130 52, 118 52 C106 52, 98 58, 80 58 C62 58, 54 52, 42 52Z"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="2"
          />
          <circle cx="58" cy="76" r="8" fill="#0F172A" stroke="#6D28D9" strokeWidth="2" />
          <circle cx="102" cy="76" r="8" fill="#0F172A" stroke="#6D28D9" strokeWidth="2" />
          <path d="M42 66 V74 M38 70 H46" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="114" cy="64" r="2.2" fill="#A78BFA" />
          <circle cx="120" cy="70" r="2.2" fill="#F472B6" />
          <circle cx="114" cy="76" r="2.2" fill="#38BDF8" />
          <circle cx="108" cy="70" r="2.2" fill="#34D399" />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <rect x="26" y="42" width="108" height="68" rx="10" fill="#1E293B" />
          <rect x="52" y="30" width="40" height="14" rx="4" fill="#334155" />
          <rect x="108" y="34" width="14" height="8" rx="2" fill="#64748B" />
          <circle cx="80" cy="76" r="26" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="80" cy="76" r="18" fill="#1E1B4B" stroke="#7C3AED" strokeWidth="2" />
          <circle cx="74" cy="70" r="5" fill="#A78BFA" opacity="0.55" />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <rect x="52" y="20" width="56" height="100" rx="18" fill="#1E293B" />
          <rect x="56" y="24" width="48" height="86" rx="14" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
          <circle cx="80" cy="24" r="16" fill="none" stroke="#7C3AED" strokeWidth="2.5" opacity="0.8" />
          <circle cx="80" cy="54" r="12" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <circle cx="80" cy="86" r="15" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
        </svg>
      );
    case 'polo':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-sm">
          <path
            d="M54 24 L40 32 L22 50 L38 64 L46 56 V118 H114 V56 L122 64 L138 50 L120 32 L106 24 C98 30, 62 30, 54 24Z"
            fill="#1E293B"
          />
          <path d="M62 24 L80 44 L98 24" fill="none" stroke="#475569" strokeWidth="3" strokeLinejoin="round" />
          <rect x="78" y="42" width="4" height="18" rx="1" fill="#334155" />
          <circle cx="94" cy="54" r="2.5" fill="#7C3AED" />
        </svg>
      );
    case 'hoodie':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-sm">
          <path
            d="M52 24 C56 14, 104 14, 108 24 L126 36 L138 78 L120 84 L114 56 V116 H46 V56 L40 84 L22 78 L34 36 L52 24Z"
            fill="#D6C7B2"
            stroke="#B8A48C"
            strokeWidth="1.5"
          />
          <path d="M56 26 C64 38, 96 38, 104 26" fill="#C4B199" />
          <path d="M60 88 H100 L106 112 H54 L60 88Z" fill="#C9B79E" />
          <path d="M72 34 V54 M88 34 V54" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'kids_tee':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-sm">
          <path
            d="M56 26 L38 34 L24 52 L38 64 L46 56 V114 H114 V56 L122 64 L136 52 L122 34 L104 26 C96 34, 64 34, 56 26Z"
            fill="#38BDF8"
          />
          <circle cx="80" cy="68" r="16" fill="#92400E" />
          <circle cx="67" cy="56" r="6" fill="#92400E" />
          <circle cx="93" cy="56" r="6" fill="#92400E" />
          <circle cx="80" cy="72" r="7" fill="#FDE68A" />
          <circle cx="74" cy="64" r="2" fill="#0F172A" />
          <circle cx="86" cy="64" r="2" fill="#0F172A" />
          <circle cx="80" cy="70" r="2.2" fill="#0F172A" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <path d="M60 46 C60 22, 100 22, 100 46" fill="none" stroke="#5B21B6" strokeWidth="5" strokeLinecap="round" />
          <path d="M36 46 H124 L116 114 H44 L36 46Z" fill="#6D28D9" />
          <path d="M36 46 H124 L120 62 H40 L36 46Z" fill="#5B21B6" />
          <rect x="74" y="58" width="12" height="8" rx="2" fill="#FBBF24" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-sm">
          <rect x="24" y="52" width="48" height="34" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <rect x="88" y="52" width="48" height="34" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <path d="M72 62 C76 58, 84 58, 88 62" fill="none" stroke="#334155" strokeWidth="4" />
          <path d="M32 60 L48 76" stroke="#64748B" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
          <path d="M96 60 L112 76" stroke="#64748B" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
        </svg>
      );
    case 'watch_fashion':
      return (
        <svg viewBox="0 0 160 140" className="w-4/5 h-4/5 drop-shadow-md">
          <rect x="64" y="14" width="32" height="32" rx="4" fill="#334155" />
          <rect x="64" y="94" width="32" height="32" rx="4" fill="#334155" />
          <circle cx="80" cy="70" r="30" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="80" cy="70" r="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
          <path d="M80 70 V54 M80 70 L92 76" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="80" cy="70" r="2.5" fill="#6D28D9" />
        </svg>
      );
    default:
      return (
        <div className="w-16 h-16 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-display font-bold text-xl">
          TZ
        </div>
      );
  }
}
