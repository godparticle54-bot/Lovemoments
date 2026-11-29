import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { navigate } from '../lib/router'
import { formatCountdown } from '../lib/utils'
import { getTheme } from '../lib/themes'
import type { PublicProject } from '../lib/types'
import { Confetti, FloatingHearts } from './ui'

type Stage =
  | 'loading'
  | 'welcome'
  | 'countdown'
  | 'cake'
  | 'letter'
  | 'gallery'
  | 'balloons'
  | 'finale'
  | 'not-found'

const BALLOON_COLORS = [
  'bg-rose-400',
  'bg-pink-400',
  'bg-amber-400',
  'bg-violet-400',
  'bg-sky-400',
  'bg-emerald-400',
  'bg-orange-400',
  'bg-fuchsia-400',
]

export default function Recipient({ code }: { code: string }) {
  const [stage, setStage] = useState<Stage>('loading')
  const [project, setProject] = useState<PublicProject | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Cake state
  const [candlesLit, setCandlesLit] = useState<boolean[]>([
    true,
    true,
    true,
    true,
    true,
  ])
  const [showConfetti, setShowConfetti] = useState(false)

  // Letter state
  const [envelopeOpen, setEnvelopeOpen] = useState(false)
  const [typed, setTyped] = useState('')

  // Balloons
  const [popped, setPopped] = useState<Set<string>>(new Set())

  // Music — never autoplays; only starts from the user's own tap.
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [musicPlaying, setMusicPlaying] = useState(false)

  // Countdown tick (the value itself just forces a re-render each second)
  const [, setNow] = useState(Date.now())

  const isPreview =
    new URLSearchParams(window.location.search).get('preview') === '1'

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  useEffect(() => {
    if (stage !== 'countdown') return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [stage])

  // Typewriter for the letter
  useEffect(() => {
    if (!envelopeOpen || !project?.letter) return
    setTyped('')
    let i = 0
    const t = window.setInterval(() => {
      i += 2
      setTyped(project.letter.slice(0, i))
      if (i >= project.letter.length) window.clearInterval(t)
    }, 28)
    return () => window.clearInterval(t)
  }, [envelopeOpen, project?.letter])

  // Stop music when leaving the page
  useEffect(() => {
    return () => {
      audioRef.current?.pause()
    }
  }, [])

  async function load() {
    setStage('loading')

    // Owner preview (?preview=1): the owner may view their own draft.
    // Everyone else only ever sees published projects.
    if (isPreview) {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()
      if (currentUser) {
        const { data: owned, error: ownErr } = await supabase
          .from('birthday_projects')
          .select('*, birthday_photos(*), birthday_messages(*)')
          .eq('public_code', code)
          .eq('user_id', currentUser.id)
          .single()
        if (!ownErr && owned) {
          setProject(normalise(owned))
          setStage('welcome')
          return
        }
      }
    }

    const { data, error } = await supabase.rpc('get_public_project', {
      p_code: code,
    })
    if (error || !data) {
      // Fallback: direct select (works when RLS allows public read of published rows)
      const { data: rows, error: selErr } = await supabase
        .from('birthday_projects')
        .select('*, birthday_photos(*), birthday_messages(*)')
        .eq('public_code', code)
        .eq('published', true)
        .single()
      if (selErr || !rows) {
        setError(
          'This surprise could not be found. It may be a draft, unpublished, or the link may be mistyped.',
        )
        setStage('not-found')
        return
      }
      setProject(normalise(rows))
      setStage('welcome')
      return
    }
    setProject(normalise(data))
    setStage('welcome')
  }

  function normalise(row: Record<string, unknown>): PublicProject {
    const photos = (row.birthday_photos as unknown[]) ?? []
    const messages = (row.birthday_messages as unknown[]) ?? []
    return {
      ...(row as unknown as PublicProject),
      photos: photos as PublicProject['photos'],
      messages: messages as PublicProject['messages'],
    }
  }

  function toggleMusic() {
    if (!project?.background_music) return
    if (!audioRef.current) {
      audioRef.current = new Audio(project.background_music)
      audioRef.current.loop = true
      audioRef.current.volume = 0.5
    }
    if (musicPlaying) {
      audioRef.current.pause()
      setMusicPlaying(false)
    } else {
      void audioRef.current.play()
      setMusicPlaying(true)
    }
  }

  function blowCandle(i: number) {
    setCandlesLit((prev) => {
      const next = [...prev]
      next[i] = false
      if (next.every((c) => !c)) {
        setShowConfetti(true)
        window.setTimeout(() => setShowConfetti(false), 5000)
      }
      return next
    })
  }

  function blowAll() {
    setCandlesLit([false, false, false, false, false])
    setShowConfetti(true)
    window.setTimeout(() => setShowConfetti(false), 5000)
  }

  function replay() {
    setCandlesLit([true, true, true, true, true])
    setEnvelopeOpen(false)
    setTyped('')
    setPopped(new Set())
    setStage('welcome')
    window.scrollTo({ top: 0 })
  }

  if (stage === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-rose-50 text-rose-900/60">
        Opening your surprise… 💗
      </div>
    )
  }

  if (stage === 'not-found' || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-rose-50 px-4">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
          <p className="text-5xl">🎈</p>
          <h1 className="font-display mt-4 text-2xl font-bold">
            This surprise isn't here
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-rose-900/60">
            {error ??
              'It may be a draft, it may have been unpublished, or the link may be mistyped.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 font-bold text-white"
          >
            Make your own surprise ♥
          </button>
        </div>
      </div>
    )
  }

  const theme = getTheme(project.theme)
  const target = project.birthday_date
    ? new Date(project.birthday_date + 'T00:00:00')
    : null
  const countdown = target ? formatCountdown(target) : null
  const allOut = candlesLit.every((c) => !c)

  const nextButton = (label: string, onClick: () => void) => (
    <button
      onClick={onClick}
      className={`mt-8 rounded-full px-8 py-4 font-bold shadow-xl transition hover:scale-[1.03] ${theme.accentButton}`}
    >
      {label}
    </button>
  )

  return (
    <div className={`min-h-screen ${theme.page} ${theme.text}`}>
      {showConfetti && <Confetti />}
      {project.background_music && (
        <button
          onClick={toggleMusic}
          aria-label={musicPlaying ? 'Pause music' : 'Play music'}
          className="fixed right-4 bottom-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-xl"
        >
          {musicPlaying ? '⏸️' : '🎵'}
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5 }}
          className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-4 py-14 text-center"
        >
          {stage === 'welcome' && (
            <>
              <FloatingHearts />
              <p className="relative text-sm font-semibold tracking-[0.2em] uppercase opacity-70">
                💌 {project.welcome_message || 'You have a surprise waiting…'}
              </p>
              <h1 className="font-display relative mt-4 text-5xl leading-tight font-black md:text-6xl">
                Happy Birthday,
                <br />
                <span className={theme.accentText}>
                  {project.recipient_name || 'Someone Special'} 🎂
                </span>
              </h1>
              {project.sender_name && (
                <p className="relative mt-4 text-lg opacity-75">
                  With all my love, {project.sender_name}
                </p>
              )}
              {isPreview && (
                <p className="relative mt-3 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-bold text-amber-800">
                  Preview — only you can see this draft
                </p>
              )}
              {nextButton(
                'Begin the surprise →',
                () => setStage(target ? 'countdown' : 'cake'),
              )}
            </>
          )}

          {stage === 'countdown' && countdown && (
            <>
              <FloatingHearts count={8} />
              <p className="relative text-sm font-semibold tracking-[0.2em] uppercase opacity-70">
                Counting down to the big day
              </p>
              <h2 className="font-display relative mt-3 text-4xl font-bold md:text-5xl">
                {countdown.passed
                  ? '🎉 It’s today! Happy Birthday! 🎉'
                  : 'The celebration is coming…'}
              </h2>
              <div className="relative mt-8 grid w-full max-w-lg grid-cols-4 gap-3">
                {[
                  [countdown.days, 'days'],
                  [countdown.hours, 'hours'],
                  [countdown.minutes, 'minutes'],
                  [countdown.seconds, 'seconds'],
                ].map(([v, l]) => (
                  <div
                    key={l as string}
                    className={`rounded-3xl px-2 py-5 shadow-lg ${theme.surface}`}
                  >
                    <div
                      className={`font-display text-4xl font-black ${theme.accentText}`}
                    >
                      {String(v).padStart(2, '0')}
                    </div>
                    <div className="mt-1 text-[11px] tracking-wide uppercase opacity-60">
                      {l}
                    </div>
                  </div>
                ))}
              </div>
              <p className="relative mt-4 text-sm opacity-60">
                {target?.toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              {nextButton('See the cake 🎂', () => setStage('cake'))}
            </>
          )}

          {stage === 'cake' && (
            <>
              <h2 className="font-display relative text-4xl font-bold md:text-5xl">
                Make a wish, {project.recipient_name || 'dear'}! 🎂
              </h2>
              <p className="relative mt-2 text-sm opacity-70">
                Tap each candle to blow it out — or blow them all out at once.
              </p>
              {/* Cake */}
              <div className="relative mt-10">
                <div className="relative flex justify-center gap-5">
                  {candlesLit.map((lit, i) => (
                    <button
                      key={i}
                      onClick={() => blowCandle(i)}
                      aria-label={lit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} is out`}
                      className="flex flex-col items-center"
                    >
                      {lit ? (
                        <span className="animate-flicker text-2xl">🔥</span>
                      ) : (
                        <span className="text-2xl opacity-40">💨</span>
                      )}
                      <span className="mt-1 block h-12 w-2.5 rounded-full bg-gradient-to-b from-amber-200 to-amber-400" />
                    </button>
                  ))}
                </div>
                <div
                  className={`mx-auto mt-1 h-8 w-72 max-w-full rounded-t-2xl ${theme.cakeTop} shadow-inner`}
                />
                <div
                  className={`mx-auto h-20 w-72 max-w-full rounded-b-2xl ${theme.cakeBody} relative shadow-xl`}
                >
                  <div className="absolute inset-x-0 top-3 flex justify-center gap-2 text-lg">
                    🍓 🍒 🫐 🍓
                  </div>
                  <p className="font-display absolute inset-x-0 bottom-3 text-center text-lg font-bold text-white/90">
                    Happy Birthday!
                  </p>
                </div>
                <div className="mx-auto mt-1 h-3 w-80 max-w-full rounded-full bg-white/60 shadow" />
              </div>
              <p className="relative mt-6 text-sm font-semibold">
                {allOut
                  ? '✨ Your wish is on its way to the stars! ✨'
                  : `${candlesLit.filter(Boolean).length} candle${candlesLit.filter(Boolean).length === 1 ? '' : 's'} still burning…`}
              </p>
              <div className="relative flex flex-wrap justify-center gap-3">
                {!allOut && (
                  <button
                    onClick={blowAll}
                    className="mt-6 rounded-full border-2 border-current px-6 py-3 text-sm font-bold opacity-80 hover:opacity-100"
                  >
                    💨 Blow them all out
                  </button>
                )}
                {allOut &&
                  nextButton('Open your letter 💌', () => setStage('letter'))}
              </div>
            </>
          )}

          {stage === 'letter' && (
            <>
              <h2 className="font-display text-4xl font-bold md:text-5xl">
                A letter, just for you 💌
              </h2>
              {!envelopeOpen ? (
                <button
                  onClick={() => setEnvelopeOpen(true)}
                  className="group relative mt-10"
                  aria-label="Open the envelope"
                >
                  <div
                    className={`relative h-48 w-72 max-w-full rounded-2xl shadow-2xl transition group-hover:-rotate-1 ${theme.envelope}`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-24 rounded-t-2xl ${theme.envelopeFlap}`}
                      style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                    />
                    <div className="absolute inset-x-0 bottom-6 text-center">
                      <span className="text-4xl">💌</span>
                      <p className="mt-2 text-sm font-bold opacity-80">
                        Tap to open
                      </p>
                    </div>
                  </div>
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`mt-8 w-full max-w-xl rounded-3xl p-8 text-left shadow-2xl ${theme.surface}`}
                >
                  <p className="font-display text-2xl leading-relaxed whitespace-pre-wrap">
                    {typed}
                    <span className="animate-caret">▍</span>
                  </p>
                  {project.sender_name && typed.length >= project.letter.length && (
                    <p className="font-display mt-6 text-right text-xl font-bold">
                      — {project.sender_name} 💗
                    </p>
                  )}
                </motion.div>
              )}
              {envelopeOpen &&
                typed.length >= project.letter.length &&
                nextButton(
                  project.photos.length > 0
                    ? 'See our memories 🖼️'
                    : 'Pop the balloons 🎈',
                  () =>
                    setStage(
                      project.photos.length > 0 ? 'gallery' : 'balloons',
                    ),
                )}
            </>
          )}

          {stage === 'gallery' && (
            <>
              <h2 className="font-display text-4xl font-bold md:text-5xl">
                Our memories 🖼️
              </h2>
              <p className="mt-2 text-sm opacity-70">
                Every picture is a little piece of us.
              </p>
              <div className="mt-8 grid w-full grid-cols-2 gap-4 md:grid-cols-3">
                {project.photos.map((ph, i) => (
                  <motion.figure
                    key={ph.id}
                    initial={{ opacity: 0, rotate: i % 2 === 0 ? -4 : 4 }}
                    animate={{ opacity: 1, rotate: i % 2 === 0 ? -3 : 3 }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-xl bg-white p-2 pb-4 shadow-xl"
                  >
                    <img
                      src={ph.public_url}
                      alt={ph.caption || `Memory ${i + 1}`}
                      className="aspect-square w-full rounded-lg object-cover"
                    />
                    {ph.caption && (
                      <figcaption className="font-display mt-2 text-center text-sm text-zinc-700 italic">
                        {ph.caption}
                      </figcaption>
                    )}
                  </motion.figure>
                ))}
              </div>
              {nextButton('Pop the balloons 🎈', () => setStage('balloons'))}
            </>
          )}

          {stage === 'balloons' && (
            <>
              <h2 className="font-display text-4xl font-bold md:text-5xl">
                Pop a balloon 🎈
              </h2>
              <p className="mt-2 text-sm opacity-70">
                Each one is hiding a little message for you.
              </p>
              {project.messages.length === 0 ? (
                <p className="mt-8 text-lg opacity-70">
                  No balloon messages this time — but the love is still all
                  here. 💗
                </p>
              ) : (
                <div className="mt-8 flex flex-wrap items-start justify-center gap-4">
                  {project.messages.map((m, i) => {
                    const isPopped = popped.has(m.id)
                    return (
                      <div key={m.id} className="w-36 text-center">
                        {isPopped ? (
                          <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={`rounded-3xl p-4 text-sm leading-snug shadow-lg ${theme.surface}`}
                          >
                            💥 {m.text}
                          </motion.div>
                        ) : (
                          <button
                            onClick={() =>
                              setPopped((prev) => new Set(prev).add(m.id))
                            }
                            className={`animate-bob block w-full rounded-full rounded-b-[50%] px-4 py-10 text-4xl shadow-xl ${BALLOON_COLORS[i % BALLOON_COLORS.length]}`}
                            style={{ animationDelay: `${(i % 4) * 0.4}s` }}
                            aria-label="Pop this balloon"
                          >
                            🎈
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              {nextButton('One last surprise… ✨', () => setStage('finale'))}
            </>
          )}

          {stage === 'finale' && (
            <>
              <FloatingHearts count={14} />
              <p className="relative text-5xl">💗</p>
              <h2 className="font-display relative mt-4 text-4xl leading-tight font-black md:text-5xl">
                {project.final_message ||
                  'Happy birthday — I love you, today and always.'}
              </h2>
              {project.anniversary_date && (
                <p className="relative mt-4 text-sm opacity-70">
                  💍 Celebrating {project.anniversary_date} — and every year
                  after.
                </p>
              )}
              <div className="relative mt-8 flex flex-wrap justify-center gap-3">
                <button
                  onClick={replay}
                  className={`rounded-full px-8 py-4 font-bold shadow-xl transition hover:scale-[1.03] ${theme.accentButton}`}
                >
                  ↻ Replay the surprise
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="rounded-full border-2 border-current px-8 py-4 font-bold opacity-80 hover:opacity-100"
                >
                  Make your own ♥
                </button>
              </div>
              <p className="relative mt-8 text-xs opacity-50">
                Made with 💗 on LoveMoments — Every love story deserves a
                beautiful celebration.
              </p>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
