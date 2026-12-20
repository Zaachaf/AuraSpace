import React, { useEffect, useRef, useState } from 'react';
import { Camera, Gift, Sparkles, X } from 'lucide-react';
import { NPCProfile, VenueConfig, VenueVoucher } from '../types';
import { sound } from '../utils/sound';

interface CoopHuntGameProps {
  npc: NPCProfile;
  venue: VenueConfig;
  onComplete: (voucher: VenueVoucher) => void;
  onClose: () => void;
}

export const CoopHuntGame: React.FC<CoopHuntGameProps> = ({
  npc,
  venue,
  onComplete,
  onClose,
}) => {
  const [reticle, setReticle] = useState({ x: 50, y: 50 });
  const [target, setTarget] = useState({ x: 32, y: 38 });
  const [flash, setFlash] = useState(false);
  const [captured, setCaptured] = useState<VenueVoucher | null>(null);
  const [hint, setHint] = useState(`${npc.nickname}: "Geser bidikan ke arah cahaya langka!"`);
  const areaRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  // Rare AR object gently floats around the venue
  useEffect(() => {
    if (captured) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      setTarget({
        x: 50 + Math.sin(t * 0.9) * 28,
        y: 46 + Math.cos(t * 1.15) * 22,
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [captured]);

  const distance = Math.hypot(reticle.x - target.x, reticle.y - target.y);
  const locked = distance <= 16;

  const updateReticle = (clientX: number, clientY: number) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(12, Math.min(88, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(14, Math.min(86, ((clientY - rect.top) / rect.height) * 100));
    setReticle({ x, y });
  };

  const handleShutter = () => {
    if (captured) return;
    sound.shutter();
    setFlash(true);
    setTimeout(() => setFlash(false), 180);

    if (locked) {
      const voucher = venue.voucherPool[Math.floor(Math.random() * venue.voucherPool.length)];
      setCaptured(voucher);
      sound.reveal();
      setHint(`Berhasil difoto bareng ${npc.nickname}! Voucher tenant aktif.`);
      onComplete(voucher);
    } else {
      const dirX = target.x > reticle.x ? 'kanan' : 'kiri';
      const dirY = target.y > reticle.y ? 'bawah' : 'atas';
      setHint(`${npc.nickname}: "Sedikit lagi! Geser ke ${dirX} ${dirY} pas bingkai hijau!"`);
      sound.miss();
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md">
      <div className="glass-panel animate-pop-in relative flex w-full max-w-md flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Co-op Spot Hunt
            </h3>
            <p className="text-[11px] text-white/60">
              Potret {venue.huntObjectName} bareng {npc.nickname}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Viewfinder Arena */}
        <div
          ref={areaRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            updateReticle(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateReticle(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
          className="relative h-76 w-full touch-none overflow-hidden select-none"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${venue.bgGradient[1]} 0%, #090e14 82%)`,
          }}
        >
          {/* Faint AR grid lines */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:36px_36px]" />

          {/* Rare AR Collectible */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${target.x}%`, top: `${target.y}%` }}
          >
            <div className="relative flex flex-col items-center">
              <div
                className="animate-pulse-ring absolute h-20 w-20 rounded-full"
                style={{ border: `2px solid ${venue.huntObjectColor}` }}
              />
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white/80 bg-slate-950/60 shadow-2xl backdrop-blur-sm"
                style={{
                  boxShadow: `0 0 28px ${venue.huntObjectColor}`,
                  transform: 'rotate(12deg)',
                }}
              >
                <Sparkles className="h-7 w-7 text-amber-200" />
              </div>
            </div>
          </div>

          {/* Draggable Viewfinder Reticle */}
          {!captured && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-colors duration-150"
              style={{ left: `${reticle.x}%`, top: `${reticle.y}%` }}
            >
              <div
                className={`relative flex h-24 w-24 items-center justify-center rounded-2xl border-2 transition-all ${
                  locked
                    ? 'scale-105 border-emerald-400 bg-emerald-400/12 shadow-[0_0_25px_rgba(52,211,153,0.5)]'
                    : 'border-white/75 bg-white/5'
                }`}
              >
                <div className="h-2 w-2 rounded-full bg-white" />
                <span
                  className={`absolute -bottom-6 rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                    locked
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-black/60 text-white/85'
                  }`}
                >
                  {locked ? 'TERKUNCI • JEPRET!' : 'Geser ke objek'}
                </span>
              </div>
            </div>
          )}

          {/* Camera shutter flash */}
          {flash && <div className="pointer-events-none absolute inset-0 bg-white/85" />}

          {/* Partner Live Callout */}
          <div className="pointer-events-none absolute top-3 inset-x-3 flex justify-center">
            <div className="rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              {hint}
            </div>
          </div>

          {/* Captured Voucher Celebration */}
          {captured && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
              <div className="animate-pop-in w-full max-w-xs rounded-3xl border border-amber-300/60 bg-slate-900/95 p-4 text-center shadow-2xl">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                  <Gift className="h-6 w-6" />
                </div>
                <p className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                  Voucher Tenant Terbuka!
                </p>
                <h4 className="font-display mt-1 text-lg font-extrabold text-white">
                  {captured.discount}
                </h4>
                <p className="text-xs font-semibold text-white/85">{captured.tenant}</p>
                <p className="text-[11px] text-white/60">{captured.title}</p>
                <div className="mt-3 rounded-xl border border-dashed border-amber-300/50 bg-amber-400/10 py-1.5 font-mono text-sm font-bold tracking-widest text-amber-200">
                  {captured.code}
                </div>
                <p className="mt-1 text-[10px] text-white/45">{captured.expiresIn} • Tersimpan di Dompet Voucher</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Shutter */}
        <div className="p-4">
          {captured ? (
            <button
              type="button"
              onClick={onClose}
              className="font-display w-full rounded-2xl py-3 text-sm font-bold text-slate-950 transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${venue.accentColor}, ${venue.secondaryColor})`,
              }}
            >
              Selesai & Buka Chat dengan {npc.nickname}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleShutter}
              className={`font-display flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition active:scale-[0.98] ${
                locked
                  ? 'bg-emerald-400 text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.45)]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Camera className="h-4 w-4" />
              <span>{locked ? 'Potret Sekarang! (+Voucher)' : 'Arahkan Bidikan ke Objek AR'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
