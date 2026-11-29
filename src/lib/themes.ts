import type { ThemeId } from './types'

export interface Theme {
  id: ThemeId
  name: string
  tagline: string
  /** Page background (Tailwind classes) */
  page: string
  /** Card / surface background */
  surface: string
  /** Primary text colour */
  text: string
  /** Secondary / muted text colour */
  muted: string
  /** Primary accent (buttons, highlights) */
  accent: string
  /** Accent button classes */
  accentButton: string
  /** Accent text colour */
  accentText: string
  /** Decorative gradient used behind the hero / welcome screen */
  heroGradient: string
  /** Cake colours */
  cakeTop: string
  cakeBody: string
  /** Envelope colours */
  envelope: string
  envelopeFlap: string
  /** A short description shown in the theme gallery */
  description: string
}

export const THEMES: Record<ThemeId, Theme> = {
  'romantic-pink': {
    id: 'romantic-pink',
    name: 'Romantic Pink',
    tagline: 'Soft, dreamy and full of love',
    page: 'bg-gradient-to-b from-rose-50 via-pink-50 to-rose-100',
    surface: 'bg-white/85',
    text: 'text-rose-950',
    muted: 'text-rose-900/60',
    accent: 'bg-rose-500',
    accentButton:
      'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-300/50 hover:from-rose-600 hover:to-pink-600',
    accentText: 'text-rose-600',
    heroGradient:
      'bg-[radial-gradient(ellipse_at_top,#ffe4ea_0%,#fff5f7_55%,#fff9f2_100%)]',
    cakeTop: 'bg-rose-300',
    cakeBody: 'bg-rose-400',
    envelope: 'bg-rose-200',
    envelopeFlap: 'bg-rose-300',
    description:
      'Blush pinks, soft gradients and floating hearts — the classic LoveMoments look.',
  },
  'luxury-black-gold': {
    id: 'luxury-black-gold',
    name: 'Luxury Black & Gold',
    tagline: 'Elegant, timeless, unforgettable',
    page: 'bg-gradient-to-b from-neutral-950 via-zinc-900 to-neutral-950',
    surface: 'bg-zinc-900/85',
    text: 'text-amber-50',
    muted: 'text-amber-100/60',
    accent: 'bg-amber-500',
    accentButton:
      'bg-gradient-to-r from-amber-400 to-yellow-600 text-neutral-950 shadow-lg shadow-amber-500/30 hover:from-amber-300 hover:to-yellow-500',
    accentText: 'text-amber-400',
    heroGradient:
      'bg-[radial-gradient(ellipse_at_top,#3f3f46_0%,#18181b_60%,#09090b_100%)]',
    cakeTop: 'bg-amber-300',
    cakeBody: 'bg-neutral-800',
    envelope: 'bg-zinc-800',
    envelopeFlap: 'bg-amber-500',
    description:
      'Midnight black with shimmering gold — a birthday that feels like a black-tie celebration.',
  },
  'cute-anime-love': {
    id: 'cute-anime-love',
    name: 'Cute Anime Love',
    tagline: 'Playful, bright and kawaii',
    page: 'bg-gradient-to-b from-sky-100 via-pink-100 to-amber-100',
    surface: 'bg-white/90',
    text: 'text-fuchsia-950',
    muted: 'text-fuchsia-900/60',
    accent: 'bg-fuchsia-500',
    accentButton:
      'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 text-white shadow-lg shadow-fuchsia-300/50 hover:from-fuchsia-600 hover:to-amber-500',
    accentText: 'text-fuchsia-600',
    heroGradient:
      'bg-[radial-gradient(ellipse_at_top,#fbcfe8_0%,#e0f2fe_55%,#fef3c7_100%)]',
    cakeTop: 'bg-sky-300',
    cakeBody: 'bg-fuchsia-400',
    envelope: 'bg-sky-200',
    envelopeFlap: 'bg-fuchsia-300',
    description:
      'Pastel skies, sparkles and big smiles — a cute anime-style celebration.',
  },
  'vintage-scrapbook': {
    id: 'vintage-scrapbook',
    name: 'Vintage Memory Scrapbook',
    tagline: 'Warm memories, lovingly kept',
    page: 'bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100',
    surface: 'bg-[#fffdf5]/90',
    text: 'text-amber-950',
    muted: 'text-amber-900/60',
    accent: 'bg-amber-700',
    accentButton:
      'bg-gradient-to-r from-amber-700 to-orange-700 text-amber-50 shadow-lg shadow-amber-700/30 hover:from-amber-800 hover:to-orange-800',
    accentText: 'text-amber-800',
    heroGradient:
      'bg-[radial-gradient(ellipse_at_top,#fef3c7_0%,#fffbeb_55%,#fff9f2_100%)]',
    cakeTop: 'bg-amber-200',
    cakeBody: 'bg-amber-600',
    envelope: 'bg-amber-200',
    envelopeFlap: 'bg-amber-400',
    description:
      'Cream paper, washi tape and polaroids — every memory pasted in with love.',
  },
}

export const THEME_LIST: Theme[] = [
  THEMES['romantic-pink'],
  THEMES['luxury-black-gold'],
  THEMES['cute-anime-love'],
  THEMES['vintage-scrapbook'],
]

export function getTheme(id: string | null | undefined): Theme {
  if (id && id in THEMES) return THEMES[id as ThemeId]
  return THEMES['romantic-pink']
}
