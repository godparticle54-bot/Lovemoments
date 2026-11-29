import { useState } from 'react'
import { motion } from 'framer-motion'
import { navigate } from '../lib/router'
import { THEME_LIST, getTheme } from '../lib/themes'
import { FadeIn, FloatingHearts } from './ui'

const EXAMPLES = [
  {
    name: 'For Ayesha',
    theme: 'romantic-pink',
    text: 'A blush-pink surprise with a countdown, a letter and twelve polaroid memories.',
  },
  {
    name: 'For Rahim',
    theme: 'luxury-black-gold',
    text: 'Black and gold elegance — a cake, a golden envelope and a final message under the stars.',
  },
  {
    name: 'For Sakura',
    theme: 'cute-anime-love',
    text: 'Pastel skies and sparkles — the cutest little birthday adventure ever made.',
  },
  {
    name: 'For Grandma',
    theme: 'vintage-scrapbook',
    text: 'A scrapbook of fifty years of memories, pasted in with love and washi tape.',
  },
] as const

const FAQS = [
  {
    q: 'Is LoveMoments really free?',
    a: 'Yes — completely free. No paid plans, no subscriptions, no premium-only features and no payment gateways. Every theme and every feature is free for everyone.',
  },
  {
    q: 'Does the person I surprise need an account?',
    a: 'No. Once you publish your surprise, anyone with the link can open it — no sign-up, no login. Drafts stay private and can never be opened by link.',
  },
  {
    q: 'Can I change the theme after I start?',
    a: 'Yes. Switch between all four themes any time — Romantic Pink, Luxury Black & Gold, Cute Anime Love and Vintage Memory Scrapbook — and everything you wrote and uploaded stays exactly as it is.',
  },
  {
    q: 'What happens if I unpublish a surprise?',
    a: 'The public link stops working immediately. You can publish it again any time from your dashboard.',
  },
  {
    q: 'Can I add photos and music?',
    a: 'Yes. Add up to 12 photos with captions (they are compressed automatically so they load fast) and pick background music that plays only when your loved one taps play — music never autoplays.',
  },
  {
    q: 'Is my surprise private until I share it?',
    a: 'Yes. Only you can see your drafts. A surprise becomes visible to link-holders only after you press Publish. Treat the link as shareable, not secret — anyone with it can open it.',
  },
]

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="min-h-screen bg-[#fff9f2] text-rose-950">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-left"
          >
            <span className="text-2xl">💗</span>
            <span className="font-display text-2xl font-bold tracking-tight">
              Love<span className="text-rose-500">Moments</span>
            </span>
          </button>
          <nav className="hidden items-center gap-6 text-sm font-medium text-rose-900/70 md:flex">
            <a href="#how-it-works" className="hover:text-rose-600">
              How it works
            </a>
            <a href="#themes" className="hover:text-rose-600">
              Themes
            </a>
            <a href="#examples" className="hover:text-rose-600">
              Examples
            </a>
            <a href="#faq" className="hover:text-rose-600">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/login')}
              className="rounded-full px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              Log in
            </button>
            <button
              onClick={() => navigate('/register')}
              className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-300/50 hover:from-rose-600 hover:to-pink-600"
            >
              Create Your Surprise
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#ffe4ea_0%,#fff5f7_55%,#fff9f2_100%)]">
        <FloatingHearts />
        <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-20 text-center md:pt-24 md:pb-28">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-semibold tracking-[0.2em] text-rose-500 uppercase"
          >
            💌 Every love story deserves a beautiful celebration
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display mx-auto mt-4 max-w-3xl text-5xl leading-[1.05] font-black md:text-7xl"
          >
            Make Their Birthday{' '}
            <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 bg-clip-text text-transparent">
              Unforgettable
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-rose-900/70 md:text-lg"
          >
            Create a personalised birthday surprise website for the one you
            love — a countdown, a cake to blow out, a love letter, photos and
            balloons. Free forever, ready to share with one link.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <button
              onClick={() => navigate('/register')}
              className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-rose-300/60 transition hover:scale-[1.03] hover:from-rose-600 hover:to-pink-600 sm:w-auto"
            >
              Create Your Surprise ♥
            </button>
            <button
              onClick={() =>
                document
                  .getElementById('examples')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="w-full rounded-full border-2 border-rose-300 bg-white/70 px-8 py-4 text-base font-bold text-rose-600 transition hover:bg-white sm:w-auto"
            >
              Explore Examples
            </button>
          </motion.div>
          <p className="mt-4 text-xs text-rose-900/50">
            Free forever · No card required · Recipient needs no account
          </p>

          {/* Mini preview card */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="mx-auto mt-12 max-w-2xl rounded-3xl border border-rose-200 bg-white/80 p-6 text-left shadow-2xl shadow-rose-200/60 backdrop-blur"
          >
            <p className="text-center text-xs font-semibold tracking-[0.2em] text-rose-500 uppercase">
              A little preview
            </p>
            <p className="font-display mt-2 text-center text-3xl font-bold">
              Happy Birthday, Ayesha 🎂
            </p>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {[
                ['12', 'days'],
                ['08', 'hours'],
                ['42', 'mins'],
                ['19', 'secs'],
              ].map(([v, l]) => (
                <div
                  key={l}
                  className="rounded-2xl bg-rose-50 px-2 py-3"
                >
                  <div className="font-display text-2xl font-bold text-rose-600">
                    {v}
                  </div>
                  <div className="text-[11px] tracking-wide text-rose-900/50 uppercase">
                    {l}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-sm text-rose-900/60">
              …then a cake to blow out, a sealed letter, polaroids and
              balloons — all waiting for her. 💗
            </p>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <FadeIn>
          <h2 className="font-display text-center text-3xl font-bold md:text-4xl">
            How it works
          </h2>
          <p className="mt-2 text-center text-rose-900/60">
            From an idea to happy tears in four easy steps.
          </p>
        </FadeIn>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: '💝',
              title: '1. Create it',
              text: 'Add their name, birthday, your letter, photos and a final surprise message.',
            },
            {
              icon: '🎨',
              title: '2. Pick a theme',
              text: 'Choose from four beautiful themes. Switch any time — nothing you wrote is lost.',
            },
            {
              icon: '👀',
              title: '3. Preview & publish',
              text: 'Walk through the whole experience yourself, then press Publish to make it live.',
            },
            {
              icon: '🔗',
              title: '4. Share the link',
              text: 'Send one link. They open it with no account — countdown, cake, letter, balloons.',
            },
          ].map((s, i) => (
            <FadeIn key={s.title} delay={i * 0.08}>
              <div className="h-full rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
                <div className="text-4xl">{s.icon}</div>
                <h3 className="font-display mt-3 text-xl font-bold">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-rose-900/60">
                  {s.text}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* Theme gallery */}
      <section
        id="themes"
        className="bg-gradient-to-b from-rose-50 to-[#fff9f2] py-16 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-4">
          <FadeIn>
            <h2 className="font-display text-center text-3xl font-bold md:text-4xl">
              Four themes, one love
            </h2>
            <p className="mt-2 text-center text-rose-900/60">
              Every theme has its own look and feeling — pick the one that
              feels like them.
            </p>
          </FadeIn>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {THEME_LIST.map((theme, i) => (
              <FadeIn key={theme.id} delay={i * 0.08}>
                <button
                  onClick={() => navigate('/register')}
                  className="block h-full w-full overflow-hidden rounded-3xl border border-rose-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className={`h-36 ${theme.heroGradient} relative`}>
                    <div className="absolute inset-0 flex items-center justify-center text-5xl">
                      {theme.id === 'romantic-pink' && '💗'}
                      {theme.id === 'luxury-black-gold' && '👑'}
                      {theme.id === 'cute-anime-love' && '🌸'}
                      {theme.id === 'vintage-scrapbook' && '📖'}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl font-bold">
                      {theme.name}
                    </h3>
                    <p className="mt-1 text-sm text-rose-500 italic">
                      {theme.tagline}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-rose-900/60">
                      {theme.description}
                    </p>
                    <span
                      className={`mt-4 inline-block rounded-full px-4 py-2 text-xs font-bold ${theme.accentButton}`}
                    >
                      Use this theme →
                    </span>
                  </div>
                </button>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Feature showcase */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <FadeIn>
          <h2 className="font-display text-center text-3xl font-bold md:text-4xl">
            Everything a birthday surprise needs
          </h2>
        </FadeIn>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['⏳', 'Live countdown', 'Days, hours, minutes and seconds ticking down to their big moment.'],
            ['🎂', 'Interactive cake', 'Tap each candle — or blow them all out at once — for a burst of confetti.'],
            ['💌', 'Sealed love letter', 'An animated envelope that opens into a typewriter love letter, word by word.'],
            ['🖼️', 'Polaroid gallery', 'Up to 12 photos with captions, styled like a scrapbook of memories.'],
            ['🎈', 'Surprise balloons', 'Floating balloons and hearts, each hiding a little message from you.'],
            ['🎵', 'Background music', 'Choose music that plays only when they tap play. It never autoplays.'],
          ].map(([icon, title, text], i) => (
            <FadeIn key={title} delay={i * 0.06}>
              <div className="h-full rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
                <div className="text-3xl">{icon}</div>
                <h3 className="font-display mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-rose-900/60">
                  {text}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* Example experiences */}
      <section
        id="examples"
        className="bg-gradient-to-b from-[#fff9f2] to-rose-50 py-16 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-4">
          <FadeIn>
            <h2 className="font-display text-center text-3xl font-bold md:text-4xl">
              Example experiences
            </h2>
            <p className="mt-2 text-center text-rose-900/60">
              A peek at what a finished surprise feels like.
            </p>
          </FadeIn>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EXAMPLES.map((ex, i) => {
              const theme = getTheme(ex.theme)
              return (
                <FadeIn key={ex.name} delay={i * 0.08}>
                  <div
                    className={`h-full rounded-3xl border p-6 shadow-sm ${theme.page} ${theme.text}`}
                  >
                    <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-60">
                      {theme.name}
                    </p>
                    <h3 className="font-display mt-2 text-2xl font-bold">
                      {ex.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed opacity-75">
                      {ex.text}
                    </p>
                  </div>
                </FadeIn>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 md:py-20">
        <FadeIn>
          <h2 className="font-display text-center text-3xl font-bold md:text-4xl">
            Frequently asked questions
          </h2>
        </FadeIn>
        <div className="mt-8 space-y-3">
          {FAQS.map((f, i) => (
            <FadeIn key={f.q} delay={i * 0.04}>
              <div className="overflow-hidden rounded-2xl border border-rose-100 bg-white">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold"
                >
                  {f.q}
                  <span className="ml-4 text-rose-400">
                    {openFaq === i ? '−' : '+'}
                  </span>
                </button>
                {openFaq === i && (
                  <p className="px-5 pb-5 text-sm leading-relaxed text-rose-900/65">
                    {f.a}
                  </p>
                )}
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-6 py-14 text-center text-white shadow-2xl shadow-rose-300/50">
            <FloatingHearts count={8} />
            <h2 className="font-display relative text-3xl font-bold md:text-4xl">
              Someone you love has a birthday coming.
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-white/85">
              Make it the one they never forget. It takes five minutes — and
              it is free forever.
            </p>
            <button
              onClick={() => navigate('/register')}
              className="relative mt-7 rounded-full bg-white px-8 py-4 font-bold text-rose-600 shadow-xl transition hover:scale-[1.03]"
            >
              Create Your Surprise ♥
            </button>
          </div>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="border-t border-rose-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-rose-900/55 md:flex-row">
          <p>
            💗 <strong className="text-rose-600">LoveMoments</strong> — Every
            love story deserves a beautiful celebration.
          </p>
          <p>Free forever · No paid plans · Made with love</p>
        </div>
      </footer>
    </div>
  )
}
