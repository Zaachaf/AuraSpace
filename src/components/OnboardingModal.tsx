import React, { useState } from 'react';
import { MapPin, Sparkles, X } from 'lucide-react';
import {
  AccessoryType,
  AuraStatus,
  HairStyle,
  PlayerProfile,
  VenueId,
} from '../types';
import {
  ACCESSORIES,
  AURA_META,
  HAIR_COLORS,
  HAIR_STYLES,
  INTEREST_OPTIONS,
  OUTFIT_COLORS,
  SKIN_TONES,
} from '../data/avatars';
import { VENUES, VENUE_ORDER } from '../data/venues';
import { AvatarPortrait } from './AvatarPortrait';

interface OnboardingModalProps {
  initialProfile: PlayerProfile;
  initialVenue: VenueId;
  isEditing: boolean;
  onSave: (profile: PlayerProfile, venueId: VenueId) => void;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  initialVenue,
  isEditing,
  onSave,
  onClose,
}) => {
  const [nickname, setNickname] = useState(initialProfile.nickname);
  const [aura, setAura] = useState<AuraStatus>(initialProfile.aura);
  const [venueId, setVenueId] = useState<VenueId>(initialVenue);
  const [interests, setInterests] = useState<string[]>(initialProfile.interests);
  const [appearance, setAppearance] = useState(initialProfile.appearance);

  const toggleInterest = (tag: string) => {
    setInterests((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return [...prev.slice(1), tag];
      return [...prev, tag];
    });
  };

  const handleSubmit = () => {
    const cleanName = nickname.trim() || 'Explorer';
    onSave(
      {
        ...initialProfile,
        nickname: cleanName,
        aura,
        interests: interests.length > 0 ? interests : ['Kopi Susu', 'Musik Indie', 'Jogging'],
        appearance,
      },
      venueId
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-6">
      <div className="glass-panel animate-pop-in relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-300" />
              <h2 className="font-display text-lg font-bold tracking-tight text-white">
                {isEditing ? 'Kustomisasi Avatar 3D' : 'Selamat Datang di AuraSpace'}
              </h2>
            </div>
            <p className="text-xs text-white/60">
              {isEditing
                ? 'Perbarui gaya avatar, minat, dan aura kamu secara real-time.'
                : 'Tanpa foto asli di awal — interaksi dimulai dari vibe & avatar 3D.'}
            </p>
          </div>
          {isEditing && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="custom-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Live Portrait Preview + Nickname */}
          <div className="flex items-center gap-4 rounded-2xl bg-white/5 p-3.5 border border-white/10">
            <AvatarPortrait
              appearance={appearance}
              bg={VENUES[venueId].bgGradient}
              revealProgress={100}
              size="lg"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <label className="block text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Nama Panggilan
              </label>
              <input
                type="text"
                maxLength={16}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Misal: Raka / Alya"
                className="w-full rounded-xl border border-white/15 bg-slate-900/70 px-3 py-2 text-sm font-semibold text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
              />
              <div className="flex items-center gap-1.5 text-[11px] text-white/60">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: AURA_META[aura].color }}
                />
                <span>{AURA_META[aura].label}</span>
              </div>
            </div>
          </div>

          {/* Venue Picker (only during onboarding) */}
          {!isEditing && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                <MapPin className="h-3.5 w-3.5" /> Pilih Zona Venue Awal
              </p>
              <div className="grid grid-cols-3 gap-2">
                {VENUE_ORDER.map((vid) => {
                  const v = VENUES[vid];
                  const active = venueId === vid;
                  return (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => setVenueId(vid)}
                      className={`rounded-2xl border p-2.5 text-left transition ${
                        active
                          ? 'border-white/60 bg-white/15 shadow-lg'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div
                        className="mb-1 h-2 w-8 rounded-full"
                        style={{ backgroundColor: v.accentColor }}
                      />
                      <p className="font-display text-xs font-bold text-white leading-tight">
                        {v.subtitle}
                      </p>
                      <p className="text-[10px] text-white/60">{v.zoneLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Aura Status */}
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
              Status Aura Saat Ini
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['open', 'activity', 'vibing'] as AuraStatus[]).map((status) => {
                const meta = AURA_META[status];
                const active = aura === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAura(status)}
                    className={`rounded-2xl border px-2.5 py-2 text-left transition ${
                      active
                        ? `${meta.bgClass} ${meta.borderClass}`
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: meta.color,
                          boxShadow: active ? `0 0 8px ${meta.color}` : 'none',
                        }}
                      />
                      <span className="text-[11px] font-bold text-white">{meta.shortLabel}</span>
                    </div>
                    <p className="text-[10px] leading-snug text-white/60">{meta.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hair Style & Accessory */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Gaya Rambut
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HAIR_STYLES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() =>
                      setAppearance((prev) => ({ ...prev, hairStyle: h.id as HairStyle }))
                    }
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                      appearance.hairStyle === h.id
                        ? 'border-white/60 bg-white/20 text-white'
                        : 'border-white/10 bg-white/5 text-white/65 hover:bg-white/10'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Aksesori
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() =>
                      setAppearance((prev) => ({ ...prev, accessory: acc.id as AccessoryType }))
                    }
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                      appearance.accessory === acc.id
                        ? 'border-white/60 bg-white/20 text-white'
                        : 'border-white/10 bg-white/5 text-white/65 hover:bg-white/10'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Warna Kulit
              </p>
              <div className="flex flex-wrap gap-2">
                {SKIN_TONES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAppearance((p) => ({ ...p, skinTone: c }))}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      appearance.skinTone === c ? 'scale-110 border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Warna Rambut
              </p>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAppearance((p) => ({ ...p, hairColor: c }))}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      appearance.hairColor === c ? 'scale-110 border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Warna Outfit
              </p>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAppearance((p) => ({ ...p, outfitColor: c }))}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      appearance.outfitColor === c ? 'scale-110 border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 3 Interest Tags */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                Pilih 3 Interest Tags
              </p>
              <span className="text-[11px] font-semibold text-amber-300">
                {interests.length}/3
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_OPTIONS.map((tag) => {
                const selected = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-amber-300/70 bg-amber-400/20 text-amber-100'
                        : 'border-white/10 bg-white/5 text-white/65 hover:bg-white/10'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="border-t border-white/10 px-5 py-4">
          <button
            type="button"
            onClick={handleSubmit}
            className="font-display w-full rounded-2xl py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.98]"
            style={{
              background: `linear-gradient(135deg, ${VENUES[venueId].accentColor} 0%, ${VENUES[venueId].secondaryColor} 100%)`,
            }}
          >
            {isEditing ? 'Simpan Perubahan Avatar' : `Masuk ke ${VENUES[venueId].name}`}
          </button>
        </div>
      </div>
    </div>
  );
};
