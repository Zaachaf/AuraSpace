import { CollectedVoucher, MatchState, PlayerProfile, SessionKPIs, VenueId } from '../types';

const STORAGE_KEY = 'auraspace_mvp_state_v1';

export interface PersistedState {
  profile: PlayerProfile | null;
  venueId: VenueId;
  matches: Record<string, MatchState>;
  vouchers: CollectedVoucher[];
  kpis: SessionKPIs;
  ghostUntil: number | null;
  soundEnabled: boolean;
}

export const DEFAULT_KPIS = (): SessionKPIs => ({
  icebreakersSent: 0,
  icebreakersAccepted: 0,
  sessionStartMs: Date.now(),
  venueTimeMs: {
    taman: 0,
    mall: 0,
    lapangan: 0,
  },
  mutualCheckIns: 0,
  vouchersCount: 0,
});

export function loadPersistedState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearPersistedState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
