import React from 'react';
import {
  Camera,
  EyeOff,
  MapPin,
  MessageCircle,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AuraStatus, PlayerProfile, VenueConfig, VenueId } from '../types';
import { AURA_META } from '../data/avatars';
import { VENUES, VENUE_ORDER } from '../data/venues';

interface HudOverlayProps {
  venue: VenueConfig;
  player: PlayerProfile;
  viewMode: 'ar' | 'radar';
  cameraArEnabled: boolean;
  ghostActive: boolean;
  ghostRemainingText: string;
  soundEnabled: boolean;
  unreadCount: number;
  vouchersCount: number;
  showHuntObject: boolean;
  onChangeVenue: (venueId: VenueId) => void;
  onChangeAura: (aura: AuraStatus) => void;
  onToggleViewMode: () => void;
  onToggleCameraAr: () => void;
  onToggleGhost: () => void;
  onToggleSound: () => void;
  onOpenChat: () => void;
  onOpenCustomize: () => void;
  onOpenSafetyKpi: () => void;
  onStartHunt: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  venue,
  player,
  viewMode,
  cameraArEnabled,
  ghostActive,
  ghostRemainingText,
  soundEnabled,
  unreadCount,
  vouchersCount,
  showHuntObject,
  onChangeVenue,
  onChangeAura,
  onToggleViewMode,
  onToggleCameraAr,
  onToggleGhost,
  onToggleSound,
  onOpenChat,
  onOpenCustomize,
  onOpenSafetyKpi,
  onStartHunt,
}) => {
  return (
    <>
      {/* TOP BAR: Venue Switcher & Utility Pills */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          {/* Brand + Active Venue */}
          <div className="pointer-events-auto flex min-w-0 flex-col gap-1.5">
            <div className="glass-pill flex items-center gap-2 rounded-2xl px-3 py-1.5">
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-slate-950"
                style={{
                  background: `linear-gradient(135deg, ${venue.accentColor}, ${venue.secondaryColor})`,
                }}
              >
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display truncate text-xs font-extrabold tracking-wide text-white sm:text-sm">
                    AuraSpace
                  </span>
                  <span className="hidden rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 sm:inline-flex">
                    {venue.zoneLabel}
                  </span>
                </div>
                <p className="flex items-center gap-1 truncate text-[10px] text-white/65">
                  <MapPin className="h-2.5 w-2.5 text-emerald-300" />
                  <span>
                    {venue.name} • {venue.activeUsersCount} aktif
                  </span>
                </p>
              </div>
            </div>

            {/* Compact Zone Switcher Tabs */}
            <div className="flex items-center gap-1">
              {VENUE_ORDER.map((vid) => {
                const v = VENUES[vid];
                const active = venue.id === vid;
                return (
                  <button
                    key={vid}
                    type="button"
                    onClick={() => onChangeVenue(vid)}
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-bold backdrop-blur-md transition ${
                      active
                        ? 'border-white/60 bg-white/20 text-white shadow-md'
                        : 'border-white/10 bg-slate-950/50 text-white/60 hover:bg-slate-950/70 hover:text-white'
                    }`}
                  >
                    <span
                      className="mr-1 inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: v.accentColor }}
                    />
                    {vid === 'taman' ? 'Taman' : vid === 'mall' ? 'Mall' : 'Lapangan'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Top Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenSafetyKpi}
              title="Safety, Voucher & KPI"
              className="glass-pill flex h-9 items-center gap-1.5 rounded-2xl px-2.5 text-[11px] font-bold text-emerald-200 transition hover:bg-white/15"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span className="hidden sm:inline">Aman</span>
              {vouchersCount > 0 && (
                <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
                  {vouchersCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-2xl text-white/80 transition hover:bg-white/15"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-white/45" />}
            </button>

            <button
              type="button"
              onClick={onOpenCustomize}
              title="Kustomisasi Avatar"
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-2xl text-white/85 transition hover:bg-white/15"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Ghost Mode Strip */}
        {ghostActive && (
          <div className="pointer-events-auto flex justify-center">
            <button
              type="button"
              onClick={onToggleGhost}
              className="flex items-center gap-2 rounded-full border border-purple-400/50 bg-purple-950/85 px-4 py-1.5 text-xs font-semibold text-purple-100 shadow-xl backdrop-blur-md"
            >
              <EyeOff className="h-3.5 w-3.5 text-purple-300" />
              <span>Ghost Mode Aktif ({ghostRemainingText}) • Ketuk untuk tampil lagi</span>
            </button>
          </div>
        )}
      </header>

      {/* RIGHT FLOATING QUICK ACTIONS (Ghost Panic Button, AR Camera, Radar Lite) */}
      <aside className="pointer-events-auto fixed top-1/2 right-3 z-20 flex -translate-y-1/2 flex-col gap-2 sm:right-4">
        <button
          type="button"
          onClick={onToggleGhost}
          title="Ghost Mode / Panic Button (2 jam)"
          className={`flex h-11 w-11 flex-col items-center justify-center rounded-2xl border backdrop-blur-md transition active:scale-95 ${
            ghostActive
              ? 'border-purple-300 bg-purple-500/80 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)]'
              : 'border-rose-400/35 bg-slate-950/65 text-rose-300 hover:bg-rose-500/20'
          }`}
        >
          {ghostActive ? <EyeOff className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          <span className="text-[8px] font-bold">Ghost</span>
        </button>

        <button
          type="button"
          onClick={onToggleCameraAr}
          title="Toggle Kamera AR Asli"
          className={`flex h-11 w-11 flex-col items-center justify-center rounded-2xl border backdrop-blur-md transition active:scale-95 ${
            cameraArEnabled
              ? 'border-sky-300 bg-sky-500/35 text-sky-100'
              : 'border-white/15 bg-slate-950/65 text-white/75 hover:bg-white/15'
          }`}
        >
          <Camera className="h-4 w-4" />
          <span className="text-[8px] font-bold">Cam AR</span>
        </button>

        <button
          type="button"
          onClick={onToggleViewMode}
          title="Toggle Radar 2D Lite (Hemat Baterai)"
          className={`flex h-11 w-11 flex-col items-center justify-center rounded-2xl border backdrop-blur-md transition active:scale-95 ${
            viewMode === 'radar'
              ? 'border-emerald-300 bg-emerald-500/35 text-emerald-100'
              : 'border-white/15 bg-slate-950/65 text-white/75 hover:bg-white/15'
          }`}
        >
          <Radar className="h-4 w-4" />
          <span className="text-[8px] font-bold">Radar</span>
        </button>
      </aside>

      {/* BOTTOM DOCK: Aura Switcher + Primary Navigation */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-3 sm:p-4">
        {/* Compact Aura Status Switcher */}
        <div className="pointer-events-auto glass-pill flex items-center gap-1 rounded-full p-1">
          {(['open', 'activity', 'vibing'] as AuraStatus[]).map((status) => {
            const meta = AURA_META[status];
            const active = player.aura === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onChangeAura(status)}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                  active
                    ? 'bg-white/18 text-white shadow-sm'
                    : 'text-white/55 hover:text-white/85'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: meta.color,
                    boxShadow: active ? `0 0 8px ${meta.color}` : 'none',
                  }}
                />
                <span>{status === 'open' ? 'Open' : status === 'activity' ? 'Activity' : 'Vibing'}</span>
              </button>
            );
          })}
        </div>

        {/* Main Bottom Action Dock */}
        <div className="pointer-events-auto glass-panel flex w-full max-w-md items-center justify-around rounded-3xl px-2 py-2">
          <button
            type="button"
            onClick={onToggleViewMode}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1 text-white/80 transition hover:bg-white/10"
          >
            <Radar className="h-5 w-5" style={{ color: viewMode === 'radar' ? '#34d399' : undefined }} />
            <span className="text-[10px] font-semibold">
              {viewMode === 'radar' ? 'AR 3D' : 'Radar 2D'}
            </span>
          </button>

          <button
            type="button"
            onClick={onStartHunt}
            disabled={!showHuntObject}
            className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1 transition ${
              showHuntObject
                ? 'text-amber-200 hover:bg-amber-400/15'
                : 'text-white/35'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            <span className="text-[10px] font-semibold">Spot Hunt</span>
            {showHuntObject && (
              <span className="absolute top-1 right-5 h-2 w-2 animate-ping rounded-full bg-amber-300" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1 text-white/85 transition hover:bg-white/10"
          >
            <MessageCircle className="h-5 w-5 text-sky-300" />
            <span className="text-[10px] font-semibold">Chat</span>
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-400 px-1 text-[9px] font-extrabold text-slate-950">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1 text-white/80 transition hover:bg-white/10"
          >
            <User className="h-5 w-5" style={{ color: venue.accentColor }} />
            <span className="text-[10px] font-semibold">Avatar</span>
          </button>
        </div>
      </footer>
    </>
  );
};
