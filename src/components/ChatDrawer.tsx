import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { MatchState, MeetingLandmark, NPCProfile, VenueConfig } from '../types';
import { AURA_META } from '../data/avatars';
import { VENUES } from '../data/venues';
import { AvatarPortrait } from './AvatarPortrait';

interface ChatDrawerProps {
  npcs: NPCProfile[];
  matches: Record<string, MatchState>;
  activeNpcId: string | null;
  onSelectConversation: (npcId: string | null) => void;
  onSendMessage: (npcId: string, text: string) => void;
  onMutualCheckIn: (npcId: string, landmark: MeetingLandmark) => void;
  onClose: () => void;
}

const QUICK_STARTERS = [
  'Seru banget mini-game-nya! 😄',
  'Lagi nongkrong sampai jam berapa?',
  'Mau klaim kopi/voucher bareng?',
];

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  npcs,
  matches,
  activeNpcId,
  onSelectConversation,
  onSendMessage,
  onMutualCheckIn,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const unlockedMatches = Object.values(matches)
    .filter((m) => m.unlocked)
    .sort((a, b) => b.lastActivityAt - a.lastActivityAt);

  const activeNpc = activeNpcId ? npcs.find((n) => n.id === activeNpcId) ?? null : null;
  const activeMatch = activeNpcId ? matches[activeNpcId] : undefined;
  const activeVenue: VenueConfig | null = activeNpc ? VENUES[activeNpc.venueId] : null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMatch?.messages.length]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeNpc || !draft.trim()) return;
    onSendMessage(activeNpc.id, draft.trim());
    setDraft('');
  };

  const reveal = activeMatch?.revealProgress ?? 0;
  const displayName =
    activeNpc && reveal >= 100 ? activeNpc.fullName : activeNpc?.nickname ?? '';

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="glass-panel animate-slide-up flex h-[86vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:h-[620px] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          {activeNpc && activeMatch ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowCheckInPicker(false);
                  onSelectConversation(null);
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <AvatarPortrait
                appearance={activeNpc.appearance}
                bg={activeNpc.portraitBg}
                revealProgress={reveal}
                size="sm"
                showRevealBadge
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display truncate text-sm font-bold text-white">
                    {displayName}
                  </h3>
                  {reveal >= 100 && <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                </div>
                <p className="truncate text-[10px] text-white/60">
                  {activeMatch.mutualCheckIn.active
                    ? 'Mutual Check-In Aktif'
                    : `Reveal ${Math.round(reveal)}% • ${Math.max(0, 5 - activeMatch.playerMessageCount)} pesan lagi untuk clear penuh`}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-emerald-300" />
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Proximity Chat & Match
                </h3>
                <p className="text-[11px] text-white/60">
                  {unlockedMatches.length} koneksi terbuka dari icebreaker
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Conversation List View */}
        {!activeNpc || !activeMatch || !activeVenue ? (
          <div className="custom-scroll flex-1 overflow-y-auto p-4">
            {unlockedMatches.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/8 text-white/40">
                  <MessageCircle className="h-7 w-7" />
                </div>
                <h4 className="font-display text-base font-bold text-white">
                  Belum ada chat terbuka
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Ketuk salah satu avatar 3D di venue lalu selesaikan <strong>Toss & Catch</strong>,{' '}
                  <strong>Quick Trivia</strong>, atau <strong>Co-op Spot Hunt</strong> untuk membuka
                  obrolan dan mengungkapkan foto profil mereka.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {unlockedMatches.map((m) => {
                  const npc = npcs.find((n) => n.id === m.npcId);
                  if (!npc) return null;
                  const lastMsg = m.messages[m.messages.length - 1];
                  const aura = AURA_META[npc.aura];
                  return (
                    <button
                      key={m.npcId}
                      type="button"
                      onClick={() => onSelectConversation(m.npcId)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-white/25 hover:bg-white/10"
                    >
                      <AvatarPortrait
                        appearance={npc.appearance}
                        bg={npc.portraitBg}
                        revealProgress={m.revealProgress}
                        size="md"
                        showRevealBadge
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: aura.color }}
                            />
                            <span className="font-display text-sm font-bold text-white">
                              {m.revealProgress >= 100 ? npc.fullName : npc.nickname}
                            </span>
                          </div>
                          {m.unreadCount > 0 && (
                            <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                              {m.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-white/65">
                          {lastMsg?.text ?? npc.greetingLine}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2 text-[10px] text-white/50">
                          <span>{VENUES[npc.venueId].subtitle}</span>
                          <span>•</span>
                          <span className="text-amber-200/80">
                            Reveal {Math.round(m.revealProgress)}%
                          </span>
                          {m.mutualCheckIn.active && (
                            <>
                              <span>•</span>
                              <span className="font-semibold text-emerald-300">
                                Check-In ✓
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Active Chat Thread */
          <>
            {/* Blur-to-Clear live strip */}
            <div className="border-b border-white/10 bg-white/[0.03] px-4 py-2">
              <div className="flex items-center justify-between text-[10px] font-semibold text-white/65">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  {reveal >= 100
                    ? `Foto & nama lengkap ${activeNpc.nickname} sudah terbuka penuh!`
                    : `Blur-to-Clear Profile: ${Math.round(reveal)}% terbuka`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCheckInPicker((s) => !s)}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                >
                  <MapPin className="h-3 w-3" />
                  {activeMatch.mutualCheckIn.active ? 'Titik Temu' : 'Mutual Check-In'}
                </button>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${reveal}%`,
                    background: `linear-gradient(90deg, ${activeVenue.accentColor}, ${activeVenue.secondaryColor})`,
                  }}
                />
              </div>
            </div>

            {/* Optional Mutual Check-In Public Landmark Picker */}
            {showCheckInPicker && (
              <div className="animate-slide-up border-b border-emerald-400/25 bg-emerald-950/55 px-4 py-3">
                {activeMatch.mutualCheckIn.active ? (
                  (() => {
                    const lm = activeVenue.landmarks.find(
                      (l) => l.id === activeMatch.mutualCheckIn.landmarkId
                    );
                    return (
                      <div className="flex items-start gap-2.5 text-xs text-emerald-100">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                        <div>
                          <p className="font-bold">Mutual Check-In Terkonfirmasi!</p>
                          <p className="mt-0.5 text-emerald-100/80">
                            Titik temu publik: <strong>{lm?.name}</strong> — {lm?.description}
                          </p>
                          <p className="mt-1 font-mono text-[10px] text-emerald-300/85">
                            {lm?.coordinatesLabel}
                          </p>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Pilih titik temu publik terverifikasi untuk membuka lokasi presisi:</span>
                    </div>
                    <div className="grid gap-1.5">
                      {activeVenue.landmarks.map((lm) => (
                        <button
                          key={lm.id}
                          type="button"
                          onClick={() => {
                            onMutualCheckIn(activeNpc.id, lm);
                            setShowCheckInPicker(false);
                          }}
                          className="rounded-xl border border-emerald-400/30 bg-slate-900/70 px-3 py-2 text-left transition hover:bg-emerald-500/20"
                        >
                          <p className="text-xs font-bold text-white">{lm.name}</p>
                          <p className="text-[10px] text-white/65">{lm.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            <div className="custom-scroll flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
              {activeMatch.messages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-center text-[10px] font-medium text-white/70">
                        {msg.text}
                      </span>
                    </div>
                  );
                }
                const isPlayer = msg.sender === 'player';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isPlayer ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        isPlayer
                          ? 'rounded-br-md bg-gradient-to-br from-emerald-400 to-sky-400 font-medium text-slate-950'
                          : 'rounded-bl-md border border-white/12 bg-white/10 text-white'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Quick starters */}
            {activeMatch.playerMessageCount < 2 && (
              <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 custom-scroll">
                {QUICK_STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSendMessage(activeNpc.id, q)}
                    className="shrink-0 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] text-white/80 hover:bg-white/15"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 px-3 py-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Tulis pesan ke ${activeNpc.nickname}...`}
                className="flex-1 rounded-2xl border border-white/15 bg-slate-900/75 px-4 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-400 text-slate-950 transition hover:brightness-110 active:scale-95 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
