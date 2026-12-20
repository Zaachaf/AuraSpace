import React from 'react';
import { BatteryCharging, Compass, EyeOff, Radio, Sparkles } from 'lucide-react';
import { MatchState, NPCProfile, PlayerProfile, VenueConfig } from '../types';
import { AURA_META } from '../data/avatars';

interface Radar2DLiteProps {
  venue: VenueConfig;
  player: PlayerProfile;
  npcs: NPCProfile[];
  matches: Record<string, MatchState>;
  selectedNpcId: string | null;
  onSelectNpc: (npcId: string) => void;
  onSwitchToAr: () => void;
  onStartHunt: () => void;
  ghostActive: boolean;
  showHuntObject: boolean;
}

export const Radar2DLite: React.FC<Radar2DLiteProps> = ({
  venue,
  player,
  npcs,
  matches,
  selectedNpcId,
  onSelectNpc,
  onSwitchToAr,
  onStartHunt,
  ghostActive,
  showHuntObject,
}) => {
  const playerAura = AURA_META[player.aura];

  // Map NPC world coordinates (x: -8..8, z: -10..0) onto 0..100% radar space
  const mapToRadar = (x: number, z: number) => {
    const px = 50 + (x / 10.5) * 40;
    const py = 54 + (z / 11) * 42;
    return {
      left: Math.max(12, Math.min(88, px)),
      top: Math.max(12, Math.min(88, py)),
    };
  };

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-4 pt-20 pb-28"
      style={{
        background: `radial-gradient(circle at 50% 48%, ${venue.bgGradient[1]} 0%, #070d11 72%)`,
      }}
    >
      {/* Low-power indicator */}
      <div className="mb-4 flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-200">
        <BatteryCharging className="h-3.5 w-3.5" />
        <span>Radar 2D Lite • Mode Hemat Baterai</span>
      </div>

      {/* Main Radar Dial */}
      <div className="relative aspect-square w-full max-w-[360px] rounded-full border border-white/15 bg-slate-950/65 shadow-2xl">
        {/* Concentric Privacy Rings */}
        <div className="pointer-events-none absolute inset-[12%] rounded-full border border-dashed border-white/15" />
        <div className="pointer-events-none absolute inset-[28%] rounded-full border border-white/15" />
        <div className="pointer-events-none absolute inset-[42%] rounded-full border border-white/10" />

        {/* Crosshair axes */}
        <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-white/10" />
        <div className="pointer-events-none absolute right-0 left-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />

        {/* Range Labels */}
        <span className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-widest text-white/45">
          U • 30M
        </span>
        <span className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 text-[9px] text-white/35">
          20M
        </span>
        <span className="pointer-events-none absolute top-[31%] left-1/2 -translate-x-1/2 text-[9px] text-white/35">
          10M
        </span>

        {/* Rotating Radar Sweep */}
        <div
          className="animate-radar-sweep pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, transparent 295deg, ${venue.accentColor}44 358deg, transparent 360deg)`,
          }}
        />

        {/* Center Player Beacon */}
        <div className="absolute top-[54%] left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          {ghostActive ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-purple-400/50 bg-slate-900/90 text-purple-300 shadow-lg">
              <EyeOff className="h-4 w-4" />
            </div>
          ) : (
            <div className="relative flex items-center justify-center">
              <div
                className="animate-pulse-ring absolute h-12 w-12 rounded-full"
                style={{ border: `2px solid ${playerAura.color}` }}
              />
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-[10px] font-bold text-white shadow-lg"
                style={{ boxShadow: `0 0 14px ${playerAura.color}` }}
              >
                Kamu
              </div>
            </div>
          )}
        </div>

        {/* Rare Co-op Hunt Marker */}
        {showHuntObject && (
          <button
            type="button"
            onClick={onStartHunt}
            className="absolute top-[22%] left-[50%] z-20 -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110"
          >
            <div className="flex flex-col items-center gap-0.5">
              <div
                className="flex h-8 w-8 animate-bounce items-center justify-center rounded-full border border-amber-200 bg-amber-400/25 text-amber-200 backdrop-blur-sm"
                style={{ boxShadow: `0 0 16px ${venue.huntObjectColor}` }}
              >
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="rounded-full bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                Spot Hunt
              </span>
            </div>
          </button>
        )}

        {/* NPC Blips with Privacy Radius */}
        {npcs.map((npc) => {
          const pos = mapToRadar(npc.basePosition[0], npc.basePosition[1]);
          const aura = AURA_META[npc.aura];
          const isSelected = selectedNpcId === npc.id;
          const match = matches[npc.id];

          return (
            <button
              key={npc.id}
              type="button"
              onClick={() => onSelectNpc(npc.id)}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
            >
              {/* Privacy Radius offset halo (5–15 m) */}
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-35 transition-opacity group-hover:opacity-75"
                style={{ borderColor: aura.color }}
              />
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 bg-slate-900/90 text-xs font-bold text-white transition-transform ${
                    isSelected ? 'scale-125 border-white' : 'border-white/40 group-hover:scale-110'
                  }`}
                  style={{ boxShadow: `0 0 14px ${aura.color}` }}
                >
                  {npc.nickname.slice(0, 1)}
                </div>
                <span className="rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
                  {npc.nickname} {match?.unlocked ? '✦' : ''}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Caption & Return to AR */}
      <div className="mt-5 flex max-w-sm flex-col items-center gap-3 text-center">
        <p className="flex items-center gap-1.5 text-xs text-white/65">
          <Compass className="h-3.5 w-3.5 text-white/50" />
          Posisi diacak <span className="font-semibold text-white">5–15 m</span> (Privacy Radius aktif) sebelum Mutual Check-In.
        </p>
        <button
          type="button"
          onClick={onSwitchToAr}
          className="flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25 active:scale-95"
        >
          <Radio className="h-4 w-4 text-emerald-300" />
          <span>Kembali ke Kamera AR 3D</span>
        </button>
      </div>
    </div>
  );
};
