import { useMemo, type ReactNode } from 'react'
import { motion } from 'framer-motion'

const HEARTS = ['💗', '💖', '💕', '🌸', '✨', '💝']

/** Soft floating hearts drifting up across a section (purely decorative). */
export function FloatingHearts({ count = 10 }: { count?: number }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 97) % 100,
        delay: (i * 1.7) % 12,
        duration: 11 + ((i * 37) % 9),
        size: 14 + ((i * 13) % 18),
        char: HEARTS[i % HEARTS.length],
      })),
    [count],
  )
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {hearts.map((h, i) => (
        <span
          key={i}
          className="animate-drift absolute bottom-0"
          style={{
            left: `${h.left}%`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
            fontSize: h.size,
          }}
        >
          {h.char}
        </span>
      ))}
    </div>
  )
}

const CONFETTI_COLORS = [
  '#f472b6',
  '#fbbf24',
  '#a78bfa',
  '#34d399',
  '#fb7185',
  '#38bdf8',
]

/** Lightweight CSS confetti burst (no extra dependency). */
export function Confetti({ pieces = 60 }: { pieces?: number }) {
  const confetti = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: (i * 53 + 7) % 100,
        delay: ((i * 0.37) % 2.5).toFixed(2),
        duration: (2.6 + ((i * 29) % 20) / 10).toFixed(2),
        size: 6 + ((i * 7) % 8),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
      })),
    [pieces],
  )
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {confetti.map((c, i) => (
        <span
          key={i}
          className="animate-confetti absolute top-0"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size * (c.round ? 1 : 0.6),
            background: c.color,
            borderRadius: c.round ? '50%' : 2,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.duration}s`,
          }}
        />
      ))}
    </div>
  )
}

export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export const inputClass =
  'w-full rounded-xl border border-rose-200 bg-white/90 px-4 py-3 text-sm text-rose-950 placeholder:text-rose-900/40 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200'

export const labelClass =
  'mb-1.5 block text-xs font-semibold tracking-wide text-rose-900/70 uppercase'
