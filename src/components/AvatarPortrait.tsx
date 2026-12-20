import React from 'react';
import { Eye, Lock, Sparkles } from 'lucide-react';
import { AvatarAppearance } from '../types';

interface AvatarPortraitProps {
  appearance: AvatarAppearance;
  bg?: [string, string];
  /** 0 = fully blurred/hidden, 100 = completely clear reveal */
  revealProgress?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showRevealBadge?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarPortraitProps['size']>, string> = {
  sm: 'h-11 w-11 rounded-2xl',
  md: 'h-16 w-16 rounded-2xl',
  lg: 'h-24 w-24 rounded-3xl',
  xl: 'h-32 w-32 rounded-3xl',
};

export const AvatarPortrait: React.FC<AvatarPortraitProps> = ({
  appearance,
  bg = ['#1f2937', '#334155'],
  revealProgress = 100,
  size = 'md',
  showRevealBadge = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, revealProgress));
  // Smooth blur curve: 0% -> 14px blur, 55% -> 4.5px blur, 100% -> 0px blur
  const blurPx = clamped >= 100 ? 0 : Math.pow(1 - clamped / 100, 1.4) * 14;
  const veilOpacity = clamped >= 100 ? 0 : (1 - clamped / 100) * 0.42;

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-white/15 shadow-lg ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${bg[0]} 0%, ${bg[1]} 100%)`,
      }}
    >
      {/* Subtle studio bokeh highlights */}
      <div
        className="pointer-events-none absolute -top-3 -right-3 h-14 w-14 rounded-full opacity-35 blur-md"
        style={{ background: bg[1] }}
      />
      <div className="pointer-events-none absolute -bottom-4 -left-4 h-12 w-12 rounded-full bg-white/20 blur-md" />

      {/* Stylized character illustration that smoothly reveals from blurred -> clear */}
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full transition-all duration-700 ease-out"
        style={{
          filter: `blur(${blurPx.toFixed(1)}px) saturate(${0.7 + (clamped / 100) * 0.4})`,
          transform: clamped < 100 ? 'scale(1.06)' : 'scale(1)',
        }}
        aria-label="Portrait avatar"
      >
        {/* Soft rim glow */}
        <circle cx="60" cy="52" r="34" fill="rgba(255,255,255,0.12)" />

        {/* Back hair layer for wavy / bob / ponytail */}
        {appearance.hairStyle === 'wavy' && (
          <path
            d="M27 52 C24 82 32 95 38 96 L82 96 C88 95 96 82 93 52 Z"
            fill={appearance.hairColor}
          />
        )}
        {appearance.hairStyle === 'bob' && (
          <path
            d="M29 48 C27 72 32 82 39 83 L81 83 C88 82 93 72 91 48 Z"
            fill={appearance.hairColor}
          />
        )}
        {appearance.hairStyle === 'ponytail' && (
          <>
            <path
              d="M78 36 C96 34 103 54 96 76 C92 70 86 62 82 54 Z"
              fill={appearance.hairColor}
            />
            <circle cx="80" cy="40" r="4.5" fill={appearance.accentColor} />
          </>
        )}
        {appearance.hairStyle === 'curly' && (
          <>
            <circle cx="33" cy="44" r="13" fill={appearance.hairColor} />
            <circle cx="87" cy="44" r="13" fill={appearance.hairColor} />
            <circle cx="36" cy="60" r="10" fill={appearance.hairColor} />
            <circle cx="84" cy="60" r="10" fill={appearance.hairColor} />
          </>
        )}

        {/* Shoulders & outfit */}
        <path
          d="M16 124 C16 94 34 83 60 83 C86 83 104 94 104 124 Z"
          fill={appearance.outfitColor}
        />
        {/* Jacket collar / accent stripe */}
        <path
          d="M44 84 L60 105 L76 84"
          fill="none"
          stroke={appearance.accentColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
        />

        {/* Neck */}
        <rect x="52" y="72" width="16" height="16" rx="6" fill={appearance.skinTone} />
        <path d="M52 75 Q60 82 68 75 L68 72 L52 72 Z" fill="rgba(0,0,0,0.14)" />

        {/* Ears */}
        <circle cx="34" cy="54" r="6" fill={appearance.skinTone} />
        <circle cx="86" cy="54" r="6" fill={appearance.skinTone} />

        {/* Head */}
        <rect x="34" y="28" width="52" height="50" rx="24" fill={appearance.skinTone} />

        {/* Rosy cheeks */}
        <ellipse cx="44" cy="61" rx="5.5" ry="3" fill="#ff7b89" opacity="0.28" />
        <ellipse cx="76" cy="61" rx="5.5" ry="3" fill="#ff7b89" opacity="0.28" />

        {/* Eyes & brows */}
        <path d="M43 48 Q48 45 53 48" stroke="#2c1d18" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />
        <path d="M67 48 Q72 45 77 48" stroke="#2c1d18" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />
        <circle cx="48" cy="55" r="3.6" fill="#1e1b24" />
        <circle cx="72" cy="55" r="3.6" fill="#1e1b24" />
        <circle cx="49.2" cy="53.7" r="1.3" fill="#ffffff" />
        <circle cx="73.2" cy="53.7" r="1.3" fill="#ffffff" />

        {/* Warm smile */}
        <path
          d="M52 65 Q60 72 68 65"
          stroke="#7a3e3a"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Front hair */}
        {appearance.hairStyle === 'fade' && (
          <path
            d="M34 45 C34 26 46 21 60 21 C74 21 86 26 86 45 C82 36 73 34 60 35 C47 34 38 36 34 45 Z"
            fill={appearance.hairColor}
          />
        )}
        {appearance.hairStyle === 'spiky' && (
          <path
            d="M32 46 L35 28 L46 31 L55 18 L63 29 L74 19 L80 31 L88 28 L87 47 C80 36 42 36 32 46 Z"
            fill={appearance.hairColor}
          />
        )}
        {appearance.hairStyle === 'curly' && (
          <>
            <circle cx="46" cy="27" r="11" fill={appearance.hairColor} />
            <circle cx="60" cy="23" r="12" fill={appearance.hairColor} />
            <circle cx="74" cy="27" r="11" fill={appearance.hairColor} />
          </>
        )}
        {(appearance.hairStyle === 'bob' ||
          appearance.hairStyle === 'wavy' ||
          appearance.hairStyle === 'ponytail') && (
          <path
            d="M32 48 C30 27 45 20 60 20 C75 20 90 27 88 48 C81 36 69 32 60 37 C50 32 39 36 32 48 Z"
            fill={appearance.hairColor}
          />
        )}

        {/* Accessories */}
        {appearance.accessory === 'glasses' && (
          <g fill="rgba(255,255,255,0.14)" stroke="#1e293b" strokeWidth="2.8">
            <rect x="39" y="48" width="18" height="13" rx="5" />
            <rect x="63" y="48" width="18" height="13" rx="5" />
            <line x1="57" y1="54" x2="63" y2="54" />
          </g>
        )}
        {appearance.accessory === 'headphones' && (
          <g>
            <path
              d="M30 52 C30 22 90 22 90 52"
              fill="none"
              stroke="#1e293b"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <rect x="24" y="44" width="11" height="21" rx="5.5" fill={appearance.accentColor} stroke="#1e293b" strokeWidth="2" />
            <rect x="85" y="44" width="11" height="21" rx="5.5" fill={appearance.accentColor} stroke="#1e293b" strokeWidth="2" />
          </g>
        )}
        {appearance.accessory === 'cap' && (
          <g>
            <path d="M31 38 C32 19 88 19 89 38 Z" fill={appearance.outfitColor} />
            <path d="M28 38 Q60 31 95 40 Q60 44 28 38 Z" fill="#0f172a" />
          </g>
        )}
        {appearance.accessory === 'beanie' && (
          <g>
            <path d="M31 40 C30 16 90 16 89 40 Z" fill={appearance.outfitColor} />
            <rect x="29" y="34" width="62" height="10" rx="5" fill={appearance.accentColor} opacity="0.92" />
          </g>
        )}
      </svg>

      {/* Frosted privacy veil before full reveal */}
      {veilOpacity > 0 && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background: `rgba(15, 23, 42, ${veilOpacity.toFixed(2)})`,
          }}
        />
      )}

      {/* Optional mini lock / reveal badge */}
      {showRevealBadge && (
        <div className="pointer-events-none absolute right-1 bottom-1 flex items-center gap-0.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
          {clamped >= 100 ? (
            <>
              <Sparkles className="h-2.5 w-2.5 text-amber-300" />
              {size !== 'sm' && <span>Clear</span>}
            </>
          ) : clamped >= 45 ? (
            <>
              <Eye className="h-2.5 w-2.5 text-sky-300" />
              <span>{Math.round(clamped)}%</span>
            </>
          ) : (
            <Lock className="h-2.5 w-2.5 text-white/80" />
          )}
        </div>
      )}
    </div>
  );
};
