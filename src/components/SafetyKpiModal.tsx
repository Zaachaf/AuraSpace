import React from 'react';
import {
  BarChart3,
  Clock,
  EyeOff,
  Gift,
  Home,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  CollectedVoucher,
  SafetyScenario,
  SessionKPIs,
  VenueConfig,
} from '../types';

interface SafetyKpiModalProps {
  venue: VenueConfig;
  kpis: SessionKPIs;
  vouchers: CollectedVoucher[];
  safetyScenario: SafetyScenario;
  onChangeScenario: (s: SafetyScenario) => void;
  ghostActive: boolean;
  ghostRemainingText: string;
  onToggleGhost: () => void;
  onResetDemo: () => void;
  onClose: () => void;
}

export const SafetyKpiModal: React.FC<SafetyKpiModalProps> = ({
  venue,
  kpis,
  vouchers,
  safetyScenario,
  onChangeScenario,
  ghostActive,
  ghostRemainingText,
  onToggleGhost,
  onResetDemo,
  onClose,
}) => {
  const conversionRate =
    kpis.icebreakersSent > 0
      ? Math.round((kpis.icebreakersAccepted / kpis.icebreakersSent) * 100)
      : 0;
  const elapsedMin = Math.max(1, Math.round((Date.now() - kpis.sessionStartMs) / 60000));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md">
      <div className="glass-panel animate-pop-in flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-300" />
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Keamanan, Voucher & KPI
              </h3>
              <p className="text-[11px] text-white/60">
                Sesuai spesifikasi Non-Negotiable Safety PRD AuraSpace
              </p>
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

        <div className="custom-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* KPI Metrics Grid (PRD Section 7) */}
          <section>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
              <BarChart3 className="h-3.5 w-3.5" /> Metrik Keberhasilan Live (KPI)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[10px] text-white/60">Icebreaker Rate</p>
                <p className="font-display mt-1 text-xl font-extrabold text-emerald-300">
                  {conversionRate}%
                </p>
                <p className="text-[9px] text-white/45">Target &gt; 35%</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[10px] text-white/60">Durasi Sesi</p>
                <p className="font-display mt-1 text-xl font-extrabold text-sky-300">
                  {elapsedMin} m
                </p>
                <p className="text-[9px] text-white/45">Target 8–12 m</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[10px] text-white/60">Mutual Meet</p>
                <p className="font-display mt-1 text-xl font-extrabold text-amber-300">
                  {kpis.mutualCheckIns}
                </p>
                <p className="text-[9px] text-white/45">Check-In aktif</p>
              </div>
            </div>
          </section>

          {/* Safety & Verified Venue Simulator (PRD Section 4) */}
          <section className="space-y-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
              <ShieldCheck className="h-3.5 w-3.5" /> Simulator Aturan Zona & Jam Aman
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onChangeScenario('normal')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-2.5 text-left transition ${
                  safetyScenario === 'normal'
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/65 hover:bg-white/10'
                }`}
              >
                <Sun className="h-4 w-4 text-emerald-300" />
                <span className="text-[11px] font-bold">Venue Aktif</span>
                <span className="text-[9px] opacity-75">18:45 WIB</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeScenario('curfew')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-2.5 text-left transition ${
                  safetyScenario === 'curfew'
                    ? 'border-rose-400/60 bg-rose-500/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/65 hover:bg-white/10'
                }`}
              >
                <Moon className="h-4 w-4 text-rose-300" />
                <span className="text-[11px] font-bold">Jam Rawan</span>
                <span className="text-[9px] opacity-75">&gt; 23:00 WIB</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeScenario('residential')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-2.5 text-left transition ${
                  safetyScenario === 'residential'
                    ? 'border-amber-400/60 bg-amber-500/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/65 hover:bg-white/10'
                }`}
              >
                <Home className="h-4 w-4 text-amber-300" />
                <span className="text-[11px] font-bold">Area Sepi</span>
                <span className="text-[9px] opacity-75">Non-Publik</span>
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-white/60">
              Lokasi avatar di <strong>{venue.name}</strong> selalu diberi <em>offset</em> acak{' '}
              <strong>5–15 meter</strong>. Tombol di atas bisa dipakai menguji proteksi otomatis PRD
              saat melewati jam 23:00 atau berada di area residensial.
            </p>
          </section>

          {/* Ghost Mode Card */}
          <section className="flex items-center justify-between gap-3 rounded-2xl border border-purple-400/30 bg-purple-500/10 p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/25 text-purple-200">
                <EyeOff className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Ghost Mode / Panic Button</p>
                <p className="text-[11px] text-purple-200/80">
                  {ghostActive
                    ? `Aktif • tersembunyi (${ghostRemainingText})`
                    : 'Sembunyikan avatar dari radar AR selama 2 jam tanpa notifikasi.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleGhost}
              className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition ${
                ghostActive
                  ? 'bg-white/15 text-white hover:bg-white/25'
                  : 'bg-purple-500 text-white hover:bg-purple-400'
              }`}
            >
              {ghostActive ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
          </section>

          {/* Voucher Wallet */}
          <section>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
              <Gift className="h-3.5 w-3.5 text-amber-300" /> Dompet Voucher Co-op Hunt ({vouchers.length})
            </p>
            {vouchers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-4 text-center text-xs text-white/55">
                <Sparkles className="mx-auto mb-1 h-4 w-4 text-amber-300/70" />
                Mainkan <strong>Co-op Spot Hunt</strong> bareng pemain lain untuk mendapatkan voucher
                tenant lokal!
              </div>
            ) : (
              <div className="space-y-2">
                {vouchers.map((v, i) => (
                  <div
                    key={`${v.id}-${i}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{v.tenant}</p>
                      <p className="text-[11px] text-amber-100/80">{v.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-white/50">
                        <Clock className="h-2.5 w-2.5" /> Bareng {v.partnerNickname} • {v.expiresIn}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-xs font-extrabold text-amber-300">
                        {v.discount}
                      </span>
                      <span className="font-mono text-[10px] text-white/80">{v.code}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer Reset */}
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
          <span className="text-[11px] text-white/45">Data simulasi tersimpan di localStorage</span>
          <button
            type="button"
            onClick={onResetDemo}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/15"
          >
            <RotateCcw className="h-3 w-3" /> Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
};
