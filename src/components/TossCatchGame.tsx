import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Timer, X } from 'lucide-react';
import { NPCProfile, VenueConfig } from '../types';
import { AURA_META } from '../data/avatars';
import { AvatarPortrait } from './AvatarPortrait';
import { sound } from '../utils/sound';

interface TossCatchGameProps {
  npc: NPCProfile;
  venue: VenueConfig;
  revealProgress: number;
  onComplete: (caught: boolean) => void;
  onClose: () => void;
}

export const TossCatchGame: React.FC<TossCatchGameProps> = ({
  npc,
  venue,
  revealProgress,
  onComplete,
  onClose,
}) => {
  const [timeLeft, setTimeLeft] = useState(20);
  const [throwsLeft, setThrowsLeft] = useState(3);
  const [targetX, setTargetX] = useState(50);
  const [aimX, setAimX] = useState(50);
  const [isFlying, setIsFlying] = useState(false);
  const [projPos, setProjPos] = useState({ x: 50, y: 82, scale: 1 });
  const [result, setResult] = useState<'idle' | 'caught' | 'missed' | 'timeout'>('idle');
  const [feedback, setFeedback] = useState(`Arahkan slider lalu lempar ${venue.throwableLabel} ke ${npc.nickname}!`);

  const targetXRef = useRef(50);
  const phaseRef = useRef(0);
  const aura = AURA_META[npc.aura];

  // Smooth target sway animation
  useEffect(() => {
    if (result === 'caught' || result === 'timeout') return;
    let raf = 0;
    const speed = npc.aura === 'vibing' ? 2.15 : 1.55;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      phaseRef.current += dt * speed;
      const next = 50 + Math.sin(phaseRef.current) * 30;
      targetXRef.current = next;
      setTargetX(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [result, npc.aura]);

  // Countdown timer (20s)
  useEffect(() => {
    if (result === 'caught' || result === 'timeout') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setResult('timeout');
          setFeedback('Waktu habis! Tenang, kamu masih bisa coba lagi kapan saja.');
          sound.miss();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [result]);

  const handleThrow = () => {
    if (isFlying || result === 'caught' || result === 'timeout' || throwsLeft <= 0) return;
    setIsFlying(true);
    setThrowsLeft((prev) => prev - 1);
    sound.throw();

    const startX = aimX;
    const targetSnapshot = targetXRef.current;
    const startTime = performance.now();
    const duration = 640;

    const animateFlight = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      // Slight homing feel towards the aimed lane
      const x = startX + (aimX - startX) * p;
      const y = 82 - p * 54 - Math.sin(p * Math.PI) * 18;
      const scale = 1.2 - p * 0.5;
      setProjPos({ x, y, scale });

      if (p < 1) {
        requestAnimationFrame(animateFlight);
      } else {
        setIsFlying(false);
        // Check distance against target's current position (generous forgiving radius!)
        const hitDiff = Math.abs(aimX - targetXRef.current);
        const snapDiff = Math.abs(aimX - targetSnapshot);
        const minDiff = Math.min(hitDiff, snapDiff);

        if (minDiff <= 20) {
          sound.catchSuccess();
          setResult('caught');
          setFeedback(`${npc.nickname} menangkap ${venue.throwableLabel} kamu! Proximity Chat terbuka ✨`);
          onComplete(true);
        } else if (throwsLeft <= 1) {
          sound.miss();
          setResult('timeout');
          setFeedback(`${venue.throwableLabel} meleset tipis! Coba lempar lagi untuk buka koneksi.`);
          onComplete(false);
        } else {
          sound.miss();
          setResult('missed');
          setFeedback('Tipis banget! Tunggu posisi avatar lurus dengan bidikan lalu lempar lagi.');
          setTimeout(() => setResult('idle'), 650);
        }
      }
    };

    requestAnimationFrame(animateFlight);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-md">
      <div className="glass-panel animate-pop-in relative flex w-full max-w-md flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Toss & Catch • {venue.throwableLabel}
            </h3>
            <p className="text-[11px] text-white/60">
              Lempar ke {npc.nickname} untuk membuka koneksi chat
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-amber-200">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}d
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Arena */}
        <div
          className="relative h-72 w-full overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${venue.bgGradient[1]} 0%, ${venue.bgGradient[0]} 100%)`,
          }}
        >
          {/* Distance lane guide */}
          <div
            className="pointer-events-none absolute top-10 bottom-6 w-0.5 border-l border-dashed border-white/30 transition-all duration-75"
            style={{ left: `${aimX}%` }}
          />
          <div
            className="pointer-events-none absolute top-[26%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/20"
            style={{ left: `${targetX}%` }}
          />

          {/* Target Avatar gliding smoothly */}
          <div
            className="absolute top-[26%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-150"
            style={{ left: `${targetX}%` }}
          >
            <div className="relative flex flex-col items-center">
              <div
                className={`rounded-3xl p-1 transition-all ${
                  result === 'caught' ? 'scale-115 shadow-2xl' : ''
                }`}
                style={{
                  boxShadow: `0 0 ${result === 'caught' ? '34px' : '18px'} ${aura.color}`,
                }}
              >
                <AvatarPortrait
                  appearance={npc.appearance}
                  bg={npc.portraitBg}
                  revealProgress={result === 'caught' ? Math.max(revealProgress, 55) : revealProgress}
                  size="md"
                />
              </div>
              <span className="mt-1 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-bold text-white">
                {npc.nickname}
              </span>
              {result === 'caught' && (
                <div className="absolute -top-4 -right-4 animate-bounce rounded-full bg-amber-300 p-1.5 text-slate-950 shadow-lg">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
            </div>
          </div>

          {/* Flying Projectile */}
          {isFlying && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow-lg"
              style={{
                left: `${projPos.x}%`,
                top: `${projPos.y}%`,
                transform: `translate(-50%, -50%) scale(${projPos.scale})`,
              }}
            >
              {venue.throwableEmoji}
            </div>
          )}

          {/* Launcher at bottom */}
          {!isFlying && result !== 'caught' && (
            <div
              className="absolute bottom-5 -translate-x-1/2 flex flex-col items-center gap-1"
              style={{ left: `${aimX}%` }}
            >
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/60 bg-slate-950/60 text-2xl shadow-lg backdrop-blur-sm"
                style={{ boxShadow: `0 0 18px ${venue.accentColor}88` }}
              >
                {venue.throwableEmoji}
              </div>
            </div>
          )}

          {/* Throws remaining dots */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-semibold text-white/85 backdrop-blur-sm">
            <span>Kesempatan:</span>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full ${
                  i < throwsLeft ? 'bg-amber-300' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-3 p-4">
          <p className="text-center text-xs font-medium text-white/85">{feedback}</p>

          {result === 'caught' ? (
            <button
              type="button"
              onClick={onClose}
              className="font-display w-full rounded-2xl py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
              style={{ background: `linear-gradient(135deg, ${aura.color}, ${venue.accentColor})` }}
            >
              Lanjut Ngobrol dengan {npc.nickname}
            </button>
          ) : result === 'timeout' ? (
            <button
              type="button"
              onClick={() => {
                setTimeLeft(20);
                setThrowsLeft(3);
                setResult('idle');
                setFeedback(`Coba lagi! Lempar ${venue.throwableLabel} ke ${npc.nickname}.`);
              }}
              className="font-display w-full rounded-2xl bg-white/15 py-3 text-sm font-bold text-white hover:bg-white/25"
            >
              Ulangi Lemparan
            </button>
          ) : (
            <>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-semibold text-white/55 uppercase">
                  <span>Kiri</span>
                  <span>Geser Arah Lemparan</span>
                  <span>Kanan</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={aimX}
                  onChange={(e) => setAimX(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-amber-300"
                />
              </div>
              <button
                type="button"
                onClick={handleThrow}
                disabled={isFlying}
                className="font-display flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
                style={{
                  background: `linear-gradient(135deg, ${venue.accentColor}, ${venue.secondaryColor})`,
                }}
              >
                <Send className="h-4 w-4" />
                <span>Lempar {venue.throwableLabel} {venue.throwableEmoji}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
