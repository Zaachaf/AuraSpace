import React, { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, Sparkles, X } from 'lucide-react';
import { NPCProfile, VenueConfig } from '../types';
import { AvatarPortrait } from './AvatarPortrait';
import { sound } from '../utils/sound';

interface TriviaDropGameProps {
  npc: NPCProfile;
  venue: VenueConfig;
  revealProgress: number;
  onComplete: (samePick: boolean, answerLabel: string) => void;
  onClose: () => void;
}

export const TriviaDropGame: React.FC<TriviaDropGameProps> = ({
  npc,
  venue,
  revealProgress,
  onComplete,
  onClose,
}) => {
  const question = useMemo(() => {
    const idx = npc.triviaPickIndex % venue.trivia.length;
    return venue.trivia[idx];
  }, [npc.triviaPickIndex, venue.trivia]);

  const [picked, setPicked] = useState<number | null>(null);
  const npcPick = npc.triviaPickIndex % question.options.length;
  const isSame = picked !== null && picked === npcPick;

  const handleSelect = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    sound.catchSuccess();
    onComplete(idx === npcPick, question.options[idx]);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-md">
      <div className="glass-panel animate-pop-in relative w-full max-w-md overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
              <HelpCircle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Quick Trivia Drop</h3>
              <p className="text-[11px] text-white/60">{venue.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Partner Banner */}
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
            <AvatarPortrait
              appearance={npc.appearance}
              bg={npc.portraitBg}
              revealProgress={picked !== null ? Math.max(revealProgress, 55) : revealProgress}
              size="sm"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">
                Cocokkan vibe kamu dengan {npc.nickname}!
              </p>
              <p className="text-[11px] text-white/60">{question.hint}</p>
            </div>
          </div>

          {/* Question */}
          <h4 className="font-display text-lg font-bold leading-snug text-white">
            “{question.question}”
          </h4>

          {/* Options */}
          <div className="space-y-2.5">
            {question.options.map((opt, idx) => {
              const chosen = picked === idx;
              const npcChose = picked !== null && idx === npcPick;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleSelect(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                    chosen
                      ? 'border-sky-300 bg-sky-500/25 text-white shadow-lg'
                      : npcChose
                      ? 'border-amber-300/60 bg-amber-400/15 text-amber-100'
                      : 'border-white/12 bg-white/5 text-white/85 hover:border-white/30 hover:bg-white/12'
                  }`}
                >
                  <span>{opt}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold">
                    {chosen && (
                      <span className="rounded-full bg-sky-300 px-2 py-0.5 text-slate-950">
                        Kamu
                      </span>
                    )}
                    {npcChose && (
                      <span className="rounded-full bg-amber-300 px-2 py-0.5 text-slate-950">
                        {npc.nickname}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Result card */}
          {picked !== null && (
            <div className="animate-slide-up space-y-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
              <div className="flex items-start gap-2.5">
                {isSame ? (
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                )}
                <div>
                  <p className="text-xs font-bold text-white">
                    {isSame
                      ? `Vibe Match! Jawabanmu sama persis dengan ${npc.nickname}!`
                      : `Topik seru terbuka! ${npc.nickname} juga suka bahas ini.`}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                    {question.funFact}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="font-display w-full rounded-xl py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${venue.accentColor}, ${venue.secondaryColor})`,
                }}
              >
                Buka Proximity Chat dengan {npc.nickname}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
