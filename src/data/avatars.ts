import { AccessoryType, AuraStatus, HairStyle } from '../types';

export const AURA_META: Record<
  AuraStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    color: string;
    hex: number;
    bgClass: string;
    borderClass: string;
    textClass: string;
  }
> = {
  open: {
    label: 'Open to Chat',
    shortLabel: 'Siap Disapa',
    description: 'Terbuka buat ngobrol santai atau kenalan baru.',
    color: '#22c55e',
    hex: 0x22c55e,
    bgClass: 'bg-emerald-500/20',
    borderClass: 'border-emerald-400/50',
    textClass: 'text-emerald-300',
  },
  activity: {
    label: 'Looking for Activity',
    shortLabel: 'Cari Aktivitas',
    description: 'Cari teman kopi, jogging, sparring, atau nongkrong.',
    color: '#38bdf8',
    hex: 0x38bdf8,
    bgClass: 'bg-sky-500/20',
    borderClass: 'border-sky-400/50',
    textClass: 'text-sky-300',
  },
  vibing: {
    label: 'Just Vibing',
    shortLabel: 'Mode Pasif',
    description: 'Lagi menikmati suasana sendiri, tidak ingin diganggu langsung.',
    color: '#a855f7',
    hex: 0xa855f7,
    bgClass: 'bg-purple-500/20',
    borderClass: 'border-purple-400/50',
    textClass: 'text-purple-300',
  },
};

export const SKIN_TONES = [
  '#fde1cc',
  '#f4c7a1',
  '#e0a87c',
  '#c8895b',
  '#9e653f',
  '#6e4429',
];

export const HAIR_COLORS = [
  '#1f1b24',
  '#3e2723',
  '#5d4037',
  '#8d5524',
  '#2f3640',
  '#7b3f5e',
  '#375a7f',
  '#c87d55',
];

export const OUTFIT_COLORS = [
  '#f97316',
  '#10b981',
  '#3b82f6',
  '#ec4899',
  '#8b5cf6',
  '#eab308',
  '#14b8a6',
  '#ef4444',
  '#e2e8f0',
  '#334155',
];

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'wavy', label: 'Wavy' },
  { id: 'bob', label: 'Bob' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'curly', label: 'Curly' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'fade', label: 'Clean Fade' },
];

export const ACCESSORIES: { id: AccessoryType; label: string }[] = [
  { id: 'none', label: 'Polos' },
  { id: 'glasses', label: 'Kacamata' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'cap', label: 'Topi' },
  { id: 'beanie', label: 'Beanie' },
];

export const INTEREST_OPTIONS = [
  'Kopi Susu',
  'Jogging',
  'Fotografi',
  'Futsal',
  'Basket',
  'Musik Indie',
  'Kuliner',
  'Sketsa & Seni',
  'Anime & Game',
  'Nongkrong Sore',
  'Thrifting',
  'Badminton',
  'Buku',
  'Traveling',
  'Film',
  'Gym & Lari',
];
