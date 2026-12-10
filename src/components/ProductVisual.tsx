import { useId, useState } from 'react';
import { VisualKind } from '../types';

interface ProductVisualProps {
  visualKind: VisualKind;
  imageUrl?: string;
  alt: string;
  className?: string;
}

export function ProductVisual({ visualKind, imageUrl, alt, className = '' }: ProductVisualProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imgFailed = Boolean(imageUrl && failedUrl === imageUrl);

  if (visualKind === 'photo' && imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(imageUrl)}
        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center p-4 select-none transition-transform duration-300 group-hover:scale-[1.03] ${className}`}
      style={{
        background: 'radial-gradient(circle at 50% 38%, #F8FAFC 0%, #E2E8F0 100%)',
      }}
      role="img"
      aria-label={alt}
    >
      <StudioVectorIllustration kind={visualKind} />
    </div>
  );
}

function StudioVectorIllustration({ kind }: { kind: VisualKind }) {
  const uid = useId().replace(/:/g, '');

  switch (kind) {
    case 'smartphone':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.22)]">
          <defs>
            <linearGradient id={`phoneBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`phoneScreen-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="45%" stopColor="#5B21B6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <ellipse cx="82" cy="130" rx="44" ry="5" fill="#0F172A" opacity="0.16" />
          <rect x="40" y="12" width="46" height="114" rx="9" fill={`url(#phoneBody-${uid})`} stroke="#94A3B8" strokeWidth="1" />
          <rect x="45" y="18" width="16" height="32" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="0.8" />
          <circle cx="51" cy="24" r="3.4" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
          <circle cx="51" cy="34" r="3.4" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
          <circle cx="51" cy="44" r="3.4" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
          <rect x="74" y="14" width="48" height="114" rx="9" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="77.5" y="18" width="41" height="106" rx="6.5" fill={`url(#phoneScreen-${uid})`} />
          <circle cx="98" cy="22" r="1.5" fill="#0F172A" />
          <path d="M127 42 L131 116" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.16)]">
          <ellipse cx="80" cy="122" rx="42" ry="6" fill="#0F172A" opacity="0.14" />
          <rect x="44" y="42" width="72" height="70" rx="22" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
          <path d="M44 64 H116" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="66" y="46" width="28" height="22" rx="10" fill="#F1F5F9" />
          <circle cx="80" cy="84" r="2.6" fill="#10B981" />
          <path d="M58 58 C58 34, 72 32, 74 44 L74 68 C74 72, 68 72, 68 68 L68 54 C62 56, 58 60, 58 58Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M102 58 C102 34, 88 32, 86 44 L86 68 C86 72, 92 72, 92 68 L92 54 C98 56, 102 60, 102 58Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 160 140" className="w-[86%] h-[86%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.18)]">
          <defs>
            <linearGradient id={`macScreen-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="60%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="116" rx="56" ry="6" fill="#0F172A" opacity="0.14" />
          <rect x="26" y="24" width="108" height="72" rx="6" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <rect x="31" y="29" width="98" height="62" rx="3" fill={`url(#macScreen-${uid})`} />
          <path d="M14 98 H146 L138 108 H22 L14 98Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" />
          <rect x="66" y="98" width="28" height="3" rx="1.5" fill="#94A3B8" />
        </svg>
      );
    case 'gaming':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.22)]">
          <ellipse cx="80" cy="114" rx="48" ry="6" fill="#0F172A" opacity="0.16" />
          <path
            d="M42 48 C28 48, 20 70, 22 94 C24 104, 34 106, 43 95 L53 82 H107 L117 95 C126 106, 136 104, 138 94 C140 70, 132 48, 118 48 C106 48, 98 54, 80 54 C62 54, 54 48, 42 48Z"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.6"
          />
          <path d="M62 54 L70 68 H90 L98 54" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" opacity="0.9" />
          <circle cx="58" cy="74" r="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
          <circle cx="102" cy="74" r="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
          <path d="M42 62 V72 M37 67 H47" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="114" cy="60" r="2.3" fill="#A78BFA" />
          <circle cx="120" cy="66" r="2.3" fill="#F472B6" />
          <circle cx="114" cy="72" r="2.3" fill="#38BDF8" />
          <circle cx="108" cy="66" r="2.3" fill="#34D399" />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.22)]">
          <ellipse cx="80" cy="118" rx="48" ry="6" fill="#0F172A" opacity="0.16" />
          <rect x="26" y="42" width="108" height="68" rx="10" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <rect x="52" y="29" width="40" height="15" rx="4" fill="#334155" />
          <rect x="108" y="34" width="14" height="8" rx="2" fill="#94A3B8" />
          <circle cx="80" cy="76" r="27" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="80" cy="76" r="20" fill="#1E1B4B" stroke="#7C3AED" strokeWidth="2" />
          <circle cx="80" cy="76" r="11" fill="#020617" />
          <ellipse cx="73" cy="69" rx="5" ry="3.2" transform="rotate(-30 73 69)" fill="#A78BFA" opacity="0.6" />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.22)]">
          <ellipse cx="80" cy="126" rx="34" ry="5.5" fill="#0F172A" opacity="0.18" />
          <rect x="50" y="18" width="60" height="102" rx="20" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <rect x="54" y="22" width="52" height="90" rx="16" fill="#0F172A" />
          <ellipse cx="80" cy="24" rx="18" ry="4" fill="none" stroke="#8B5CF6" strokeWidth="2.4" />
          <circle cx="80" cy="54" r="13" fill="#1E293B" stroke="#64748B" strokeWidth="1.6" />
          <circle cx="80" cy="54" r="5" fill="#334155" />
          <circle cx="80" cy="88" r="16" fill="#1E293B" stroke="#64748B" strokeWidth="1.6" />
          <circle cx="80" cy="88" r="6" fill="#334155" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 160 140" className="w-[88%] h-[88%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.2)]">
          <ellipse cx="80" cy="108" rx="60" ry="6" fill="#0F172A" opacity="0.16" />
          <rect x="16" y="42" width="128" height="60" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="1.8" />
          <rect x="21" y="47" width="118" height="50" rx="5" fill="#0F172A" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((col) => (
            <g key={col}>
              <rect x={25 + col * 12.2} y="51" width="10" height="9" rx="2" fill={col === 0 ? '#F97316' : '#334155'} />
              <rect x={25 + col * 12.2} y="62" width="10" height="9" rx="2" fill="#334155" />
              <rect x={25 + col * 12.2} y="73" width="10" height="9" rx="2" fill="#475569" />
            </g>
          ))}
          <rect x="25" y="84" width="16" height="9" rx="2" fill="#475569" />
          <rect x="44" y="84" width="54" height="9" rx="2" fill="#6D28D9" />
          <rect x="101" y="84" width="33" height="9" rx="2" fill="#475569" />
        </svg>
      );
    case 'tablet':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.2)]">
          <defs>
            <linearGradient id={`tabScreen-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="122" rx="52" ry="5.5" fill="#0F172A" opacity="0.16" />
          <rect x="26" y="24" width="108" height="88" rx="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x="32" y="30" width="96" height="76" rx="5" fill={`url(#tabScreen-${uid})`} />
          <path d="M124 20 L138 106" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M137 104 L139 112" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'powerbank':
      return (
        <svg viewBox="0 0 160 140" className="w-[82%] h-[82%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.2)]">
          <ellipse cx="80" cy="124" rx="34" ry="5.5" fill="#0F172A" opacity="0.16" />
          <rect x="46" y="20" width="68" height="98" rx="12" fill="#1E293B" stroke="#64748B" strokeWidth="1.6" />
          <circle cx="80" cy="60" r="21" fill="none" stroke="#38BDF8" strokeWidth="4" opacity="0.85" />
          <rect x="78" y="84" width="4" height="11" rx="2" fill="#38BDF8" opacity="0.85" />
          <rect x="54" y="27" width="52" height="12" rx="4" fill="#0F172A" />
          <text x="80" y="36" textAnchor="middle" fill="#34D399" fontSize="8" fontWeight="bold" fontFamily="monospace">
            100% 45W
          </text>
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 160 140" className="w-[82%] h-[82%] drop-shadow-[0_12px_16px_rgba(15,23,42,0.2)]">
          <ellipse cx="80" cy="122" rx="32" ry="6" fill="#0F172A" opacity="0.16" />
          <path
            d="M52 54 C52 24, 108 24, 108 54 L106 96 C106 114, 54 114, 54 96 Z"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.8"
          />
          <path d="M52 58 H108" stroke="#334155" strokeWidth="1.5" />
          <path d="M80 28 V58" stroke="#334155" strokeWidth="1.5" />
          <rect x="76.5" y="36" width="7" height="15" rx="3.5" fill="#7C3AED" stroke="#A78BFA" strokeWidth="1" />
          <circle cx="80" cy="96" r="4" fill="#8B5CF6" opacity="0.7" />
        </svg>
      );
    case 'polo':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_10px_14px_rgba(15,23,42,0.16)]">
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
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_10px_14px_rgba(15,23,42,0.16)]">
          <ellipse cx="80" cy="124" rx="40" ry="5" fill="#0F172A" opacity="0.12" />
          <path
            d="M52 24 C56 14, 104 14, 108 24 L126 36 L138 78 L120 84 L114 56 V116 H46 V56 L40 84 L22 78 L34 36 L52 24Z"
            fill="#E2D5C3"
            stroke="#C4B199"
            strokeWidth="1.5"
          />
          <path d="M56 26 C64 38, 96 38, 104 26" fill="#CBB89E" />
          <path d="M60 88 H100 L106 112 H54 L60 88Z" fill="#D5C4AD" />
          <path d="M72 34 V54 M88 34 V54" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'kids_tee':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_10px_14px_rgba(15,23,42,0.14)]">
          <ellipse cx="80" cy="122" rx="36" ry="5" fill="#0F172A" opacity="0.12" />
          <path
            d="M56 26 L38 34 L24 52 L38 64 L46 56 V114 H114 V56 L122 64 L136 52 L122 34 L104 26 C96 34, 64 34, 56 26Z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="1"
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
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_10px_14px_rgba(15,23,42,0.18)]">
          <path d="M60 46 C60 22, 100 22, 100 46" fill="none" stroke="#5B21B6" strokeWidth="5" strokeLinecap="round" />
          <path d="M36 46 H124 L116 114 H44 L36 46Z" fill="#6D28D9" />
          <path d="M36 46 H124 L120 62 H40 L36 46Z" fill="#5B21B6" />
          <rect x="74" y="58" width="12" height="8" rx="2" fill="#FBBF24" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 160 140" className="w-[86%] h-[86%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.18)]">
          <ellipse cx="80" cy="108" rx="48" ry="5" fill="#0F172A" opacity="0.14" />
          <rect x="22" y="48" width="50" height="36" rx="11" fill="#0F172A" stroke="#475569" strokeWidth="3" />
          <rect x="88" y="48" width="50" height="36" rx="11" fill="#0F172A" stroke="#475569" strokeWidth="3" />
          <path d="M72 60 C76 55, 84 55, 88 60" fill="none" stroke="#475569" strokeWidth="4.2" />
          <path d="M31 57 L47 73" stroke="#94A3B8" strokeWidth="2.5" opacity="0.65" strokeLinecap="round" />
          <path d="M97 57 L113 73" stroke="#94A3B8" strokeWidth="2.5" opacity="0.65" strokeLinecap="round" />
        </svg>
      );
    case 'watch_fashion':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.18)]">
          <ellipse cx="80" cy="128" rx="26" ry="4.5" fill="#0F172A" opacity="0.16" />
          <rect x="64" y="14" width="32" height="32" rx="4" fill="#1E293B" />
          <rect x="64" y="94" width="32" height="32" rx="4" fill="#1E293B" />
          <circle cx="80" cy="70" r="30" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="80" cy="70" r="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
          <path d="M80 70 V54 M80 70 L92 76" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="80" cy="70" r="2.5" fill="#6D28D9" />
        </svg>
      );
    case 'denim_jacket':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.18)]">
          <ellipse cx="80" cy="124" rx="40" ry="5" fill="#0F172A" opacity="0.14" />
          <path
            d="M54 24 L36 32 L20 76 L38 82 L46 56 V116 H114 V56 L122 82 L140 76 L124 32 L106 24 L80 34 Z"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="1.6"
          />
          <path d="M58 24 L74 42 L80 34 L86 42 L102 24" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="1.2" />
          <path d="M80 34 V116" stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="3 2" />
          <rect x="54" y="54" width="16" height="16" rx="2" fill="#1E40AF" stroke="#F59E0B" strokeWidth="1" />
          <rect x="90" y="54" width="16" height="16" rx="2" fill="#1E40AF" stroke="#F59E0B" strokeWidth="1" />
          <circle cx="77" cy="48" r="1.8" fill="#FBBF24" />
          <circle cx="77" cy="64" r="1.8" fill="#FBBF24" />
          <circle cx="77" cy="80" r="1.8" fill="#FBBF24" />
        </svg>
      );
    case 'running_shoes':
      return (
        <svg viewBox="0 0 160 140" className="w-[86%] h-[86%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.18)]">
          <ellipse cx="82" cy="112" rx="52" ry="6" fill="#0F172A" opacity="0.16" />
          <path
            d="M24 88 C24 72, 34 56, 48 52 L66 64 C78 68, 100 68, 126 76 C138 80, 140 94, 134 100 H26 C22 100, 22 94, 24 88 Z"
            fill="#4C1D95"
            stroke="#3B0764"
            strokeWidth="1.4"
          />
          <path
            d="M22 96 C46 100, 104 102, 138 96 C140 104, 132 108, 120 108 H30 C22 108, 20 102, 22 96 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
          <path d="M56 62 L72 72 M64 58 L80 68" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.2)]">
          <ellipse cx="80" cy="124" rx="36" ry="5.5" fill="#0F172A" opacity="0.16" />
          <path d="M68 24 C68 14, 92 14, 92 24" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="44" y="24" width="72" height="92" rx="18" fill="#334155" stroke="#1E293B" strokeWidth="1.6" />
          <rect x="52" y="66" width="56" height="40" rx="10" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
          <path d="M56 50 H104" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <rect x="72" y="38" width="16" height="5" rx="2" fill="#7C3AED" />
        </svg>
      );
    case 'cap':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.18)]">
          <ellipse cx="80" cy="112" rx="46" ry="6" fill="#0F172A" opacity="0.15" />
          <path
            d="M36 82 C36 44, 114 44, 114 82 Z"
            fill="#1E3A8A"
            stroke="#172554"
            strokeWidth="1.5"
          />
          <circle cx="75" cy="46" r="3" fill="#172554" />
          <path
            d="M72 80 C96 76, 134 80, 140 90 C128 96, 84 94, 42 86 Z"
            fill="#1D4ED8"
            stroke="#172554"
            strokeWidth="1.5"
          />
          <path d="M75 48 C72 60, 72 70, 74 80" fill="none" stroke="#172554" strokeWidth="1.1" />
          <circle cx="90" cy="66" r="4" fill="#FBBF24" opacity="0.9" />
        </svg>
      );
    case 'silk_dress':
      return (
        <svg viewBox="0 0 160 140" className="w-[84%] h-[84%] drop-shadow-[0_12px_14px_rgba(15,23,42,0.16)]">
          <ellipse cx="80" cy="126" rx="34" ry="5" fill="#0F172A" opacity="0.14" />
          <path
            d="M62 20 L68 38 L80 48 L92 38 L98 20 L106 24 L100 54 L120 120 C96 124, 64 124, 40 120 L60 54 L54 24 Z"
            fill="#047857"
            stroke="#065F46"
            strokeWidth="1.4"
          />
          <path d="M60 56 H100" stroke="#A7F3D0" strokeWidth="3" />
          <path d="M70 60 L58 118 M80 60 V120 M90 60 L102 118" stroke="#065F46" strokeWidth="1.2" opacity="0.6" />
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
