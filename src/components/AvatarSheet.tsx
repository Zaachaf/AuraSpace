import React from 'react';
import {
  Camera,
  HelpCircle,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { MatchState, MiniGameType, NPCProfile, VenueConfig } from '../types';
import { AURA_META } from '../data/avatars';
import { AvatarPortrait } from './AvatarPortrait';

interface AvatarSheetProps {
  npc: NPCProfile;
  venue: VenueConfig;
  match?: MatchState;
  onClose: () => void;
  onStartMiniGame: (game: MiniGameType) => void;
  onOpenChat: () => void;
}

export const AvatarSheet: React.FC<AvatarSheetProps> = ({
  npc,
  venue,
  match,
  onClose,
  onStartMiniGame,
  onOpenChat,
}) => {
  const aura = AURA_META[npc.aura];
  const reveal = match?.revealProgress ?? 0;
  const isUnlocked = Boolean(match?.unlocked);
  const displayName = reveal >= 100 ? `${npc.fullName}, ${npc.age}` : `${npc.nickname}, ${npc.age}`;
  const isVibing = npc.aura === 'vibing';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[88px] z-30 flex justify-center px-3 sm:bottom-24 sm:px-4">
      <div className="glass-panel animate-slide-up pointer-events-auto relative w-full max-w-md rounded-3xl p-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Top profile row */}
        <div className="flex items-start gap-3.5 pr-8">
          <AvatarPortrait
            appearance={npc.appearance}
            bg={npc.portraitBg}
            revealProgress={reveal}
            size="lg"
            showRevealBadge
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold leading-tight text-white">
                {displayName}
              </h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${aura.bgClass} ${aura.borderClass} ${aura.textClass}`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: aura.color }}
                />
                {aura.shortLabel}
              </span>
            </div>

            <p className="mt-0.5 text-xs font-medium text-white/75">{npc.zoneBadge}</p>

            {/* Blur-to-Clear Progress Bar */}
            <div className="mt-2">
              <div className="flex items-center justify-between text-[10px] font-medium text-white/65">
                <span className="flex items-center gap-1">
                  {reveal >= 100 ? (
                    <Sparkles className="h-3 w-3 text-amber-300" />
                  ) : (
                    <Lock className="h-3 w-3 text-white/50" />
                  )}
                  Blur-to-Clear Profile
                </span>
                <span className="font-bold text-white">{Math.round(reveal)}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${reveal}%`,
                    background: `linear-gradient(90deg, ${aura.color}, ${venue.accentColor})`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bio + Interest Tags */}
        <p className="mt-3 text-xs leading-relaxed text-white/80">{npc.bio}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {npc.interests.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/12 bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-white/85"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Privacy Radius Guarantee */}
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/8 px-3 py-1.5 text-[11px] text-emerald-200/90">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
          <span>
            {match?.mutualCheckIn.active ? (
              <>Mutual Check-In aktif — titik temu publik telah dibuka.</>
            ) : (
              <>
                Privacy Radius: jarak <strong>{npc.distanceRangeLabel}</strong> (offset acak ±{npc.privacyOffsetMeters} m).
              </>
            )}
          </span>
        </div>

        {/* Gentle nudge when Aura is Purple (Just Vibing) */}
        {isVibing && !isUnlocked && (
          <p className="mt-2 rounded-xl border border-purple-400/25 bg-purple-500/10 px-3 py-1.5 text-[11px] text-purple-200">
            Aura Ungu (<em>Just Vibing</em>) — tetap boleh kirim 1 mini-game sopan untuk menyapa!
          </p>
        )}

        {/* Icebreaker Mini-Games Grid */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onStartMiniGame('toss')}
            className="flex flex-col items-center gap-1 rounded-2xl border border-white/15 bg-white/8 px-2 py-2.5 text-center transition hover:border-white/35 hover:bg-white/15 active:scale-95"
          >
            <Target className="h-4 w-4" style={{ color: venue.accentColor }} />
            <span className="text-[11px] font-bold text-white">Toss & Catch</span>
            <span className="text-[9px] text-white/55">15–30 dtk</span>
          </button>

          <button
            type="button"
            onClick={() => onStartMiniGame('trivia')}
            className="flex flex-col items-center gap-1 rounded-2xl border border-white/15 bg-white/8 px-2 py-2.5 text-center transition hover:border-white/35 hover:bg-white/15 active:scale-95"
          >
            <HelpCircle className="h-4 w-4 text-sky-300" />
            <span className="text-[11px] font-bold text-white">Quick Trivia</span>
            <span className="text-[9px] text-white/55">1 Pertanyaan</span>
          </button>

          <button
            type="button"
            onClick={() => onStartMiniGame('hunt')}
            className="flex flex-col items-center gap-1 rounded-2xl border border-amber-300/25 bg-amber-400/10 px-2 py-2.5 text-center transition hover:border-amber-300/50 hover:bg-amber-400/20 active:scale-95"
          >
            <Camera className="h-4 w-4 text-amber-300" />
            <span className="text-[11px] font-bold text-amber-100">Co-op Hunt</span>
            <span className="text-[9px] text-amber-200/75">+Voucher</span>
          </button>
        </div>

        {/* Proximity Chat Trigger */}
        <button
          type="button"
          onClick={onOpenChat}
          disabled={!isUnlocked}
          className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold transition ${
            isUnlocked
              ? 'text-slate-950 shadow-lg hover:brightness-110 active:scale-[0.98]'
              : 'cursor-not-allowed border border-white/10 bg-white/5 text-white/40'
          }`}
          style={
            isUnlocked
              ? {
                  background: `linear-gradient(135deg, ${aura.color}, ${venue.accentColor})`,
                }
              : undefined
          }
        >
          {isUnlocked ? (
            <>
              <MessageCircle className="h-4 w-4" />
              <span>Buka Proximity Chat</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              <span>Mainkan 1 Icebreaker untuk Buka Chat</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
