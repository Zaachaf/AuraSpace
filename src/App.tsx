import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BatteryCharging, Moon, ShieldAlert, Sparkles } from 'lucide-react';
import {
  ActiveThrowEffect,
  AuraStatus,
  CollectedVoucher,
  MatchState,
  MeetingLandmark,
  MiniGameType,
  NPCProfile,
  PlayerProfile,
  SafetyScenario,
  SessionKPIs,
  VenueId,
  VenueVoucher,
} from './types';
import { VENUES } from './data/venues';
import { NPCS } from './data/npcs';
import { sound } from './utils/sound';
import {
  clearPersistedState,
  DEFAULT_KPIS,
  loadPersistedState,
  savePersistedState,
} from './utils/storage';
import { ARScene3D } from './components/ARScene3D';
import { Radar2DLite } from './components/Radar2DLite';
import { HudOverlay } from './components/HudOverlay';
import { OnboardingModal } from './components/OnboardingModal';
import { AvatarSheet } from './components/AvatarSheet';
import { TossCatchGame } from './components/TossCatchGame';
import { TriviaDropGame } from './components/TriviaDropGame';
import { CoopHuntGame } from './components/CoopHuntGame';
import { ChatDrawer } from './components/ChatDrawer';
import { SafetyKpiModal } from './components/SafetyKpiModal';

const DEFAULT_PROFILE: PlayerProfile = {
  nickname: 'Alya',
  age: 23,
  bio: 'Suka kopi susu, jalan sore, dan kenalan santai di ruang publik.',
  interests: ['Kopi Susu', 'Fotografi', 'Musik Indie'],
  aura: 'open',
  appearance: {
    skinTone: '#f4c7a1',
    hairColor: '#3e2723',
    hairStyle: 'wavy',
    outfitColor: '#10b981',
    accentColor: '#fef08a',
    pantsColor: '#1e293b',
    accessory: 'headphones',
  },
  createdAt: Date.now(),
};

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [profile, setProfile] = useState<PlayerProfile>(initial.profile ?? DEFAULT_PROFILE);
  const [showOnboarding, setShowOnboarding] = useState(!initial.profile);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);

  const [venueId, setVenueId] = useState<VenueId>(initial.venueId ?? 'taman');
  const [viewMode, setViewMode] = useState<'ar' | 'radar'>('ar');
  const [cameraArEnabled, setCameraArEnabled] = useState(false);

  const [matches, setMatches] = useState<Record<string, MatchState>>(initial.matches ?? {});
  const [vouchers, setVouchers] = useState<CollectedVoucher[]>(initial.vouchers ?? []);
  const [kpis, setKpis] = useState<SessionKPIs>(initial.kpis ?? DEFAULT_KPIS());

  const [ghostUntil, setGhostUntil] = useState<number | null>(
    initial.ghostUntil && initial.ghostUntil > Date.now() ? initial.ghostUntil : null
  );
  const [nowTick, setNowTick] = useState(Date.now());
  const [safetyScenario, setSafetyScenario] = useState<SafetyScenario>('normal');

  const [soundEnabled, setSoundEnabled] = useState(initial.soundEnabled ?? true);
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<{
    type: MiniGameType;
    npcId: string;
  } | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [activeChatNpcId, setActiveChatNpcId] = useState<string | null>(null);
  const [showSafetyKpi, setShowSafetyKpi] = useState(false);
  const [throwEffect, setThrowEffect] = useState<ActiveThrowEffect | null>(null);

  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [isAutoDimmed, setIsAutoDimmed] = useState(false);
  const idleTimerRef = useRef<number | null>(null);

  const venue = VENUES[venueId];
  const venueNpcs = useMemo(() => NPCS.filter((n) => n.venueId === venueId), [venueId]);
  const selectedNpc = selectedNpcId ? NPCS.find((n) => n.id === selectedNpcId) ?? null : null;
  const ghostActive = ghostUntil !== null && ghostUntil > nowTick;
  const ghostRemainingText = ghostActive ? formatRemaining((ghostUntil ?? 0) - nowTick) : '0:00:00';
  const unreadCount = useMemo(
    () => Object.values(matches).reduce((sum, m) => sum + (m.unreadCount || 0), 0),
    [matches]
  );

  // Check if rare Co-op Hunt object is still available in this venue
  const venueHuntCollected = useMemo(
    () => vouchers.some((v) => v.venueId === venueId),
    [vouchers, venueId]
  );

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  // Sync audio preference
  useEffect(() => {
    sound.enabled = soundEnabled;
  }, [soundEnabled]);

  // Persist state to localStorage
  useEffect(() => {
    if (showOnboarding) return;
    savePersistedState({
      profile,
      venueId,
      matches,
      vouchers,
      kpis,
      ghostUntil,
      soundEnabled,
    });
  }, [profile, venueId, matches, vouchers, kpis, ghostUntil, soundEnabled, showOnboarding]);

  // Tick timer for Ghost Mode countdown
  useEffect(() => {
    if (!ghostActive) return;
    const id = window.setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [ghostActive]);

  // Simulated Battery Optimization: auto-dim after 30s inactivity in AR mode (PRD Section 5)
  const resetIdleTimer = useCallback(() => {
    setIsAutoDimmed(false);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (viewMode === 'ar' && !showOnboarding && !activeMiniGame && !showChat) {
      idleTimerRef.current = window.setTimeout(() => {
        setIsAutoDimmed(true);
      }, 30000);
    }
  }, [viewMode, showOnboarding, activeMiniGame, showChat]);

  useEffect(() => {
    resetIdleTimer();
    const events = ['pointerdown', 'keydown', 'wheel'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  // Helper to ensure a MatchState exists and unlock after mini-game
  const unlockFromMiniGame = useCallback(
    (npc: NPCProfile, game: MiniGameType, systemNote: string, bonusReveal = 55) => {
      setMatches((prev) => {
        const existing = prev[npc.id];
        const games = existing
          ? Array.from(new Set([...existing.miniGamesCompleted, game]))
          : [game];
        const nextReveal = Math.max(existing?.revealProgress ?? 0, bonusReveal);
        const now = Date.now();
        const messages = existing ? [...existing.messages] : [];
        messages.push({
          id: `sys-${now}`,
          sender: 'system',
          text: systemNote,
          timestamp: now,
        });
        if (!existing?.unlocked) {
          messages.push({
            id: `greet-${now + 1}`,
            sender: 'npc',
            text: npc.greetingLine,
            timestamp: now + 1,
          });
        }
        messages.push({
          id: `mg-${now + 2}`,
          sender: 'npc',
          text: npc.miniGameReply[game],
          timestamp: now + 2,
        });

        return {
          ...prev,
          [npc.id]: {
            npcId: npc.id,
            venueId: npc.venueId,
            unlocked: true,
            miniGamesCompleted: games,
            messages,
            playerMessageCount: existing?.playerMessageCount ?? 0,
            revealProgress: nextReveal,
            mutualCheckIn: existing?.mutualCheckIn ?? { active: false },
            lastActivityAt: now,
            unreadCount: (existing?.unreadCount ?? 0) + 1,
          },
        };
      });
    },
    []
  );

  const handleSaveProfile = (nextProfile: PlayerProfile, nextVenue: VenueId) => {
    setProfile(nextProfile);
    if (!isEditingAvatar) {
      setVenueId(nextVenue);
      showToast(`Selamat datang di ${VENUES[nextVenue].name}! Ketuk avatar untuk icebreaker.`);
    } else {
      showToast('Avatar 3D & Aura berhasil diperbarui!');
    }
    setShowOnboarding(false);
    setIsEditingAvatar(false);
    sound.switchZone();
  };

  const handleChangeVenue = (nextId: VenueId) => {
    if (nextId === venueId) return;
    sound.switchZone();
    setVenueId(nextId);
    setSelectedNpcId(null);
    setSafetyScenario('normal');
    showToast(`Berpindah ke ${VENUES[nextId].name} (${VENUES[nextId].zoneLabel})`);
  };

  const handleChangeAura = (aura: AuraStatus) => {
    setProfile((p) => ({ ...p, aura }));
    sound.pop();
  };

  const handleToggleGhost = () => {
    if (ghostActive) {
      setGhostUntil(null);
      sound.ghostOff();
      showToast('Ghost Mode dimatikan — avatarmu kembali terlihat di radar AR.');
    } else {
      const twoHours = Date.now() + 2 * 60 * 60 * 1000;
      setGhostUntil(twoHours);
      setNowTick(Date.now());
      sound.ghostOn();
      showToast('Ghost Mode aktif 2 jam. Kamu menghilang tanpa notifikasi ke siapa pun.');
    }
  };

  const handleSelectNpc = (npcId: string) => {
    sound.pop();
    setSelectedNpcId(npcId);
  };

  const handleStartMiniGame = (type: MiniGameType, npcId?: string) => {
    const targetId = npcId ?? selectedNpcId ?? venueNpcs[0]?.id;
    if (!targetId) return;
    setSelectedNpcId(targetId);
    setActiveMiniGame({ type, npcId: targetId });
    sound.pop();
  };

  const handleTossComplete = (npc: NPCProfile, caught: boolean) => {
    setKpis((prev) => ({
      ...prev,
      icebreakersSent: prev.icebreakersSent + 1,
      icebreakersAccepted: prev.icebreakersAccepted + (caught ? 1 : 0),
    }));

    // Trigger 3D arc animation in the world behind/after
    setThrowEffect({
      id: `t-${Date.now()}`,
      targetNpcId: npc.id,
      emoji: venue.throwableEmoji,
      color: venue.accentColor,
      caught,
      startedAt: Date.now(),
    });
    window.setTimeout(() => setThrowEffect(null), 1000);

    if (caught) {
      unlockFromMiniGame(
        npc,
        'toss',
        `✨ Toss & Catch berhasil! Proximity Chat terbuka & profil reveal naik ke 55%.`,
        55
      );
      showToast(`Match! ${npc.nickname} menangkap ${venue.throwableLabel} kamu!`);
    }
  };

  const handleTriviaComplete = (npc: NPCProfile, samePick: boolean, answerLabel: string) => {
    setKpis((prev) => ({
      ...prev,
      icebreakersSent: prev.icebreakersSent + 1,
      icebreakersAccepted: prev.icebreakersAccepted + 1,
    }));
    unlockFromMiniGame(
      npc,
      'trivia',
      samePick
        ? `🎯 Quick Trivia Match! Kalian sama-sama memilih "${answerLabel}".`
        : `💡 Quick Trivia selesai! Pilihanmu: "${answerLabel}".`,
      55
    );
    showToast(
      samePick
        ? `Vibe Match dengan ${npc.nickname}! Chat terbuka.`
        : `Quick Trivia selesai — chat dengan ${npc.nickname} terbuka!`
    );
  };

  const handleHuntComplete = (npc: NPCProfile, voucher: VenueVoucher) => {
    setKpis((prev) => ({
      ...prev,
      icebreakersSent: prev.icebreakersSent + 1,
      icebreakersAccepted: prev.icebreakersAccepted + 1,
      vouchersCount: prev.vouchersCount + 1,
    }));
    setVouchers((prev) => [
      {
        ...voucher,
        venueId: npc.venueId,
        partnerNickname: npc.nickname,
        collectedAt: Date.now(),
      },
      ...prev,
    ]);
    unlockFromMiniGame(
      npc,
      'hunt',
      `🎁 Co-op Spot Hunt selesai! Voucher ${voucher.discount} (${voucher.code}) tersimpan.`,
      65
    );
    showToast(`Voucher ${voucher.discount} dari ${voucher.tenant} didapatkan!`);
  };

  const handleOpenChatForNpc = (npcId: string | null) => {
    if (npcId) {
      setMatches((prev) => {
        const m = prev[npcId];
        if (!m) return prev;
        return { ...prev, [npcId]: { ...m, unreadCount: 0 } };
      });
    }
    setActiveChatNpcId(npcId);
    setShowChat(true);
  };

  const handleSendMessage = (npcId: string, text: string) => {
    const npc = NPCS.find((n) => n.id === npcId);
    if (!npc) return;
    sound.message();

    const now = Date.now();
    let unlockedFull = false;

    setMatches((prev) => {
      const existing = prev[npcId];
      if (!existing) return prev;
      const nextCount = existing.playerMessageCount + 1;
      const targetReveal = Math.min(100, Math.max(existing.revealProgress, 55) + 10);
      const finalReveal = nextCount >= 5 ? 100 : targetReveal;
      if (existing.revealProgress < 100 && finalReveal >= 100) {
        unlockedFull = true;
      }

      return {
        ...prev,
        [npcId]: {
          ...existing,
          messages: [
            ...existing.messages,
            { id: `p-${now}`, sender: 'player', text, timestamp: now },
          ],
          playerMessageCount: nextCount,
          revealProgress: finalReveal,
          lastActivityAt: now,
          unreadCount: 0,
        },
      };
    });

    if (unlockedFull) {
      window.setTimeout(() => {
        sound.reveal();
        showToast(`✨ Foto asli & nama lengkap ${npc.fullName} terbuka penuh!`);
      }, 280);
    }

    // Simulated natural NPC reply after brief typing delay
    window.setTimeout(() => {
      sound.message();
      setMatches((prev) => {
        const existing = prev[npcId];
        if (!existing) return prev;
        const replyIdx = (existing.playerMessageCount - 1) % npc.chatReplies.length;
        const replyText = npc.chatReplies[Math.max(0, replyIdx)];
        const t = Date.now();
        return {
          ...prev,
          [npcId]: {
            ...existing,
            messages: [
              ...existing.messages,
              { id: `n-${t}`, sender: 'npc', text: replyText, timestamp: t },
            ],
            lastActivityAt: t,
          },
        };
      });
    }, 850);
  };

  const handleMutualCheckIn = (npcId: string, landmark: MeetingLandmark) => {
    const npc = NPCS.find((n) => n.id === npcId);
    if (!npc) return;
    sound.reveal();
    const now = Date.now();

    setKpis((prev) => ({
      ...prev,
      mutualCheckIns: prev.mutualCheckIns + 1,
    }));

    setMatches((prev) => {
      const existing = prev[npcId];
      if (!existing) return prev;
      return {
        ...prev,
        [npcId]: {
          ...existing,
          mutualCheckIn: {
            active: true,
            landmarkId: landmark.id,
            confirmedAt: now,
          },
          revealProgress: 100,
          messages: [
            ...existing.messages,
            {
              id: `ci-${now}`,
              sender: 'system',
              text: `📍 Mutual Check-In aktif di ${landmark.name}. Lokasi tepat telah dibuka untuk kalian berdua.`,
              timestamp: now,
            },
            {
              id: `cim-${now + 1}`,
              sender: 'npc',
              text: npc.meetReply,
              timestamp: now + 1,
            },
          ],
          lastActivityAt: now,
        },
      };
    });
    showToast(`Mutual Check-In dengan ${npc.nickname} di ${landmark.name}!`);
  };

  const handleResetDemo = () => {
    clearPersistedState();
    setMatches({});
    setVouchers([]);
    setKpis(DEFAULT_KPIS());
    setGhostUntil(null);
    setSelectedNpcId(null);
    setSafetyScenario('normal');
    setShowSafetyKpi(false);
    setShowOnboarding(true);
    setIsEditingAvatar(false);
  };

  const activeGameNpc = activeMiniGame
    ? NPCS.find((n) => n.id === activeMiniGame.npcId) ?? null
    : null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b1416] text-white">
      {/* MAIN SPATIAL VIEW: 3D AR World OR Radar 2D Lite */}
      {viewMode === 'ar' ? (
        <ARScene3D
          venue={venue}
          player={profile}
          npcs={venueNpcs}
          matches={matches}
          selectedNpcId={selectedNpcId}
          onSelectNpc={handleSelectNpc}
          onTapHuntObject={() => handleStartMiniGame('hunt', venueNpcs[0]?.id)}
          cameraArEnabled={cameraArEnabled}
          onCameraArError={(msg) => {
            setCameraArEnabled(false);
            showToast(msg);
          }}
          ghostActive={ghostActive}
          throwEffect={throwEffect}
          showHuntObject={!venueHuntCollected}
        />
      ) : (
        <Radar2DLite
          venue={venue}
          player={profile}
          npcs={venueNpcs}
          matches={matches}
          selectedNpcId={selectedNpcId}
          onSelectNpc={handleSelectNpc}
          onSwitchToAr={() => {
            setViewMode('ar');
            sound.pop();
          }}
          onStartHunt={() => handleStartMiniGame('hunt', venueNpcs[0]?.id)}
          ghostActive={ghostActive}
          showHuntObject={!venueHuntCollected}
        />
      )}

      {/* Safety Scenario Overlay (Curfew > 23:00 WIB or Residential Area) */}
      {safetyScenario !== 'normal' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/88 p-5 backdrop-blur-lg">
          <div className="glass-panel animate-pop-in max-w-sm rounded-3xl p-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              {safetyScenario === 'curfew' ? (
                <Moon className="h-7 w-7" />
              ) : (
                <ShieldAlert className="h-7 w-7" />
              )}
            </div>
            <h2 className="font-display text-lg font-extrabold text-white">
              {safetyScenario === 'curfew'
                ? 'Encounter Dijeda (Jam Rawan > 23:00)'
                : 'Area Non-Publik Terdeteksi'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/70">
              Sesuai prinsip <strong>Verified Venue Only</strong> di PRD AuraSpace, fitur AR
              encounter otomatis nonaktif di area residensial/sepi atau di atas jam 23.00 WIB demi
              keamanan bersama.
            </p>
            <button
              type="button"
              onClick={() => setSafetyScenario('normal')}
              className="font-display mt-5 w-full rounded-2xl bg-emerald-400 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110"
            >
              Kembali ke Venue Terverifikasi
            </button>
          </div>
        </div>
      )}

      {/* Battery Auto-Dim Overlay (PRD Section 5: > 30s idle in AR) */}
      {isAutoDimmed && viewMode === 'ar' && safetyScenario === 'normal' && (
        <div
          onClick={resetIdleTimer}
          className="fixed inset-0 z-30 flex cursor-pointer flex-col items-center justify-center bg-black/70 p-6 text-center backdrop-blur-[2px]"
        >
          <div className="glass-panel max-w-xs rounded-3xl p-5">
            <BatteryCharging className="mx-auto mb-2 h-8 w-8 text-emerald-300" />
            <h3 className="font-display text-base font-bold text-white">
              Auto-Dimming Hemat Baterai
            </h3>
            <p className="mt-1 text-xs text-white/70">
              Kamera AR tidak digerakkan selama 30 detik. Ketuk layar untuk lanjut atau pindah ke{' '}
              <strong>Radar 2D Lite</strong>.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAutoDimmed(false);
                  setViewMode('radar');
                }}
                className="flex-1 rounded-xl bg-emerald-400 py-2 text-xs font-bold text-slate-950"
              >
                Radar 2D Lite
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetIdleTimer();
                }}
                className="flex-1 rounded-xl bg-white/15 py-2 text-xs font-bold text-white"
              >
                Lanjut AR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Floating HUD */}
      {!showOnboarding && (
        <HudOverlay
          venue={venue}
          player={profile}
          viewMode={viewMode}
          cameraArEnabled={cameraArEnabled}
          ghostActive={ghostActive}
          ghostRemainingText={ghostRemainingText}
          soundEnabled={soundEnabled}
          unreadCount={unreadCount}
          vouchersCount={vouchers.length}
          showHuntObject={!venueHuntCollected}
          onChangeVenue={handleChangeVenue}
          onChangeAura={handleChangeAura}
          onToggleViewMode={() => {
            setViewMode((m) => (m === 'ar' ? 'radar' : 'ar'));
            sound.pop();
          }}
          onToggleCameraAr={() => {
            setCameraArEnabled((c) => !c);
            sound.pop();
          }}
          onToggleGhost={handleToggleGhost}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onOpenChat={() => handleOpenChatForNpc(null)}
          onOpenCustomize={() => {
            setIsEditingAvatar(true);
            sound.pop();
          }}
          onOpenSafetyKpi={() => {
            setShowSafetyKpi(true);
            sound.pop();
          }}
          onStartHunt={() => handleStartMiniGame('hunt', venueNpcs[0]?.id)}
        />
      )}

      {/* Selected Avatar Quick Sheet */}
      {selectedNpc && !activeMiniGame && !showChat && !showOnboarding && !isEditingAvatar && (
        <AvatarSheet
          npc={selectedNpc}
          venue={venue}
          match={matches[selectedNpc.id]}
          onClose={() => setSelectedNpcId(null)}
          onStartMiniGame={(type) => handleStartMiniGame(type, selectedNpc.id)}
          onOpenChat={() => handleOpenChatForNpc(selectedNpc.id)}
        />
      )}

      {/* Icebreaker Mini-Games */}
      {activeMiniGame?.type === 'toss' && activeGameNpc && (
        <TossCatchGame
          npc={activeGameNpc}
          venue={venue}
          revealProgress={matches[activeGameNpc.id]?.revealProgress ?? 0}
          onComplete={(caught) => handleTossComplete(activeGameNpc, caught)}
          onClose={() => {
            const npcId = activeGameNpc.id;
            const unlocked = matches[npcId]?.unlocked;
            setActiveMiniGame(null);
            if (unlocked) handleOpenChatForNpc(npcId);
          }}
        />
      )}

      {activeMiniGame?.type === 'trivia' && activeGameNpc && (
        <TriviaDropGame
          npc={activeGameNpc}
          venue={venue}
          revealProgress={matches[activeGameNpc.id]?.revealProgress ?? 0}
          onComplete={(same, ans) => handleTriviaComplete(activeGameNpc, same, ans)}
          onClose={() => {
            const npcId = activeGameNpc.id;
            const unlocked = matches[npcId]?.unlocked;
            setActiveMiniGame(null);
            if (unlocked) handleOpenChatForNpc(npcId);
          }}
        />
      )}

      {activeMiniGame?.type === 'hunt' && activeGameNpc && (
        <CoopHuntGame
          npc={activeGameNpc}
          venue={venue}
          onComplete={(voucher) => handleHuntComplete(activeGameNpc, voucher)}
          onClose={() => {
            const npcId = activeGameNpc.id;
            const unlocked = matches[npcId]?.unlocked;
            setActiveMiniGame(null);
            if (unlocked) handleOpenChatForNpc(npcId);
          }}
        />
      )}

      {/* Proximity Chat & Blur-to-Clear Drawer */}
      {showChat && (
        <ChatDrawer
          npcs={NPCS}
          matches={matches}
          activeNpcId={activeChatNpcId}
          onSelectConversation={(id) => {
            setActiveChatNpcId(id);
            if (id) {
              setMatches((prev) => {
                const m = prev[id];
                if (!m) return prev;
                return { ...prev, [id]: { ...m, unreadCount: 0 } };
              });
            }
          }}
          onSendMessage={handleSendMessage}
          onMutualCheckIn={handleMutualCheckIn}
          onClose={() => setShowChat(false)}
        />
      )}

      {/* Safety, Voucher Wallet & KPI Modal */}
      {showSafetyKpi && (
        <SafetyKpiModal
          venue={venue}
          kpis={kpis}
          vouchers={vouchers}
          safetyScenario={safetyScenario}
          onChangeScenario={(s) => {
            setSafetyScenario(s);
            if (s !== 'normal') setShowSafetyKpi(false);
          }}
          ghostActive={ghostActive}
          ghostRemainingText={ghostRemainingText}
          onToggleGhost={handleToggleGhost}
          onResetDemo={handleResetDemo}
          onClose={() => setShowSafetyKpi(false)}
        />
      )}

      {/* Onboarding & Avatar Customizer Modal */}
      {(showOnboarding || isEditingAvatar) && (
        <OnboardingModal
          initialProfile={profile}
          initialVenue={venueId}
          isEditing={isEditingAvatar && !showOnboarding}
          onSave={handleSaveProfile}
          onClose={() => setIsEditingAvatar(false)}
        />
      )}

      {/* Floating subtle Toast notification */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center px-4">
          <div className="glass-panel animate-slide-up flex items-center gap-2 rounded-full border-white/25 px-4 py-2 text-xs font-semibold text-white shadow-2xl">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
