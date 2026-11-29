import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { navigate } from '../lib/router'
import { compressImage, copyText, publicUrl } from '../lib/utils'
import { THEME_LIST } from '../lib/themes'
import type {
  BirthdayMessage,
  BirthdayPhoto,
  BirthdayProject,
  ThemeId,
} from '../lib/types'
import { inputClass, labelClass } from './ui'

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

const MUSIC_CHOICES = [
  { value: '', label: 'No music' },
  {
    value: 'https://cdn.pixabay.com/audio/2023/09/19/audio_0e8f8f8f8f.mp3',
    label: 'Soft Piano — gentle & romantic',
  },
  {
    value: 'https://cdn.pixabay.com/audio/2022/10/25/audio_1a2b3c4d5e.mp3',
    label: 'Warm Acoustic — cosy & sweet',
  },
]

export default function Editor({ projectId }: { projectId: string }) {
  const { user, loading } = useAuth()
  const [project, setProject] = useState<BirthdayProject | null>(null)
  const [photos, setPhotos] = useState<BirthdayPhoto[]>([])
  const [messages, setMessages] = useState<BirthdayMessage[]>([])
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [uploading, setUploading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [newBalloon, setNewBalloon] = useState('')
  const saveTimer = useRef<number | null>(null)
  const firstLoad = useRef(true)

  useEffect(() => {
    if (loading) return
    if (!user) {
      navigate('/login')
      return
    }
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user, projectId])

  async function load() {
    setFetching(true)
    const { data, error } = await supabase
      .from('birthday_projects')
      .select('*')
      .eq('id', projectId)
      .single()
    if (error || !data) {
      setError('Could not open this project. It may not exist or belong to you.')
      setFetching(false)
      return
    }
    setProject(data as BirthdayProject)
    const [ph, msg] = await Promise.all([
      supabase
        .from('birthday_photos')
        .select('*')
        .eq('project_id', projectId)
        .order('sort_order'),
      supabase
        .from('birthday_messages')
        .select('*')
        .eq('project_id', projectId)
        .order('sort_order'),
    ])
    setPhotos((ph.data ?? []) as BirthdayPhoto[])
    setMessages((msg.data ?? []) as BirthdayMessage[])
    setFetching(false)
  }

  /** Debounced autosave of the project fields. */
  function updateField<K extends keyof BirthdayProject>(
    key: K,
    value: BirthdayProject[K],
  ) {
    if (!project) return
    const next = { ...project, [key]: value }
    setProject(next)
    setSaveStatus('saving')
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void saveProject(next)
    }, 800)
  }

  async function saveProject(p: BirthdayProject) {
    const { error } = await supabase
      .from('birthday_projects')
      .update({
        recipient_name: p.recipient_name,
        sender_name: p.sender_name,
        birthday_date: p.birthday_date,
        anniversary_date: p.anniversary_date,
        welcome_message: p.welcome_message,
        letter: p.letter,
        final_message: p.final_message,
        background_music: p.background_music,
        theme: p.theme,
      })
      .eq('id', p.id)
    setSaveStatus(error ? 'error' : 'saved')
    if (!error) {
      window.setTimeout(() => setSaveStatus((s) => (s === 'saved' ? 'idle' : s)), 3000)
    }
  }

  async function togglePublish() {
    if (!project) return
    setSaveStatus('saving')
    const { error } = await supabase
      .from('birthday_projects')
      .update({ published: !project.published })
      .eq('id', project.id)
    if (error) {
      setSaveStatus('error')
      setError(error.message)
      return
    }
    setProject({ ...project, published: !project.published })
    setSaveStatus('saved')
  }

  async function onPhotoFiles(files: FileList | null) {
    if (!files || !project || !user) return
    if (photos.length + files.length > 12) {
      setError('You can add up to 12 photos per surprise.')
      return
    }
    setUploading(true)
    setError(null)
    for (const raw of Array.from(files)) {
      if (!raw.type.startsWith('image/')) continue
      try {
        const { file } = await compressImage(raw)
        const path = `${user.id}/${project.id}/${Date.now()}-${file.name}`
        const { error: upErr } = await supabase.storage
          .from('photos')
          .upload(path, file, { contentType: 'image/jpeg', upsert: false })
        if (upErr) throw upErr
        const {
          data: { publicUrl: url },
        } = supabase.storage.from('photos').getPublicUrl(path)
        const { data, error: insErr } = await supabase
          .from('birthday_photos')
          .insert({
            project_id: project.id,
            storage_path: path,
            public_url: url,
            caption: '',
            sort_order: photos.length,
          })
          .select()
          .single()
        if (insErr) throw insErr
        setPhotos((prev) => [...prev, data as BirthdayPhoto])
      } catch (e) {
        setError(
          e instanceof Error ? e.message : 'Could not upload that photo.',
        )
      }
    }
    setUploading(false)
  }

  async function updateCaption(photo: BirthdayPhoto, caption: string) {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, caption } : p)),
    )
    await supabase
      .from('birthday_photos')
      .update({ caption })
      .eq('id', photo.id)
  }

  async function deletePhoto(photo: BirthdayPhoto) {
    await supabase.storage.from('photos').remove([photo.storage_path])
    await supabase.from('birthday_photos').delete().eq('id', photo.id)
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
  }

  async function addBalloon() {
    if (!project || !newBalloon.trim() || messages.length >= 8) return
    const { data, error } = await supabase
      .from('birthday_messages')
      .insert({
        project_id: project.id,
        text: newBalloon.trim(),
        sort_order: messages.length,
      })
      .select()
      .single()
    if (error) {
      setError(error.message)
      return
    }
    setMessages((prev) => [...prev, data as BirthdayMessage])
    setNewBalloon('')
  }

  async function deleteBalloon(id: string) {
    await supabase.from('birthday_messages').delete().eq('id', id)
    setMessages((prev) => prev.filter((m) => m.id !== id))
  }

  async function copyLink() {
    if (!project) return
    const ok = await copyText(publicUrl(project.public_code))
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    }
  }

  useEffect(() => {
    firstLoad.current = false
  }, [])

  if (loading || fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center text-rose-900/60">
        Loading your surprise…
      </div>
    )
  }
  if (error && !project) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-5xl">😔</p>
        <p className="font-display mt-4 text-2xl font-bold">{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-6 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 font-bold text-white"
        >
          ← Back to dashboard
        </button>
      </div>
    )
  }
  if (!project) return null

  return (
    <div className="min-h-screen bg-[#fff9f2]">
      <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm font-semibold text-rose-600 hover:underline"
          >
            ← Dashboard
          </button>
          <div className="flex items-center gap-2 text-sm">
            <span
              className={
                saveStatus === 'error'
                  ? 'font-semibold text-red-600'
                  : saveStatus === 'saving'
                    ? 'text-amber-600'
                    : 'text-emerald-600'
              }
            >
              {saveStatus === 'saving'
                ? 'Saving…'
                : saveStatus === 'saved'
                  ? '✓ All changes saved'
                  : saveStatus === 'error'
                    ? 'Could not save — check your connection'
                    : 'All changes saved'}
            </span>
            <button
              onClick={togglePublish}
              className={`rounded-full px-4 py-2 font-bold text-white ${
                project.published
                  ? 'bg-zinc-500 hover:bg-zinc-600'
                  : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600'
              }`}
            >
              {project.published ? 'Unpublish' : 'Publish ♥'}
            </button>
          </div>
        </div>
        {project.published && (
          <div className="border-t border-emerald-100 bg-emerald-50 px-4 py-3">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-emerald-700">
                Published ✓ Your surprise is live
              </span>
              <input
                readOnly
                value={publicUrl(project.public_code)}
                onFocus={(e) => e.target.select()}
                className="min-w-0 flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-900"
              />
              <button
                onClick={copyLink}
                className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {copied ? 'Copied ✓' : '📋 Copy link'}
              </button>
              <a
                href={publicUrl(project.public_code)}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700"
              >
                Open it to test ↗
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-display text-3xl font-bold">
          {project.recipient_name
            ? `For ${project.recipient_name} 💗`
            : 'Your surprise 💗'}
        </h1>
        <p className="mt-1 text-sm text-rose-900/60">
          Everything saves automatically as you type.
        </p>
        {error && (
          <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        {/* Basics */}
        <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">The basics</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="recipient">
                Recipient's name *
              </label>
              <input
                id="recipient"
                value={project.recipient_name}
                onChange={(e) => updateField('recipient_name', e.target.value)}
                className={inputClass}
                placeholder="e.g. Ayesha"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="sender">
                Your name (sender)
              </label>
              <input
                id="sender"
                value={project.sender_name}
                onChange={(e) => updateField('sender_name', e.target.value)}
                className={inputClass}
                placeholder="e.g. Rahim"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="birthday">
                Birthday date
              </label>
              <input
                id="birthday"
                type="date"
                value={project.birthday_date ?? ''}
                onChange={(e) =>
                  updateField('birthday_date', e.target.value || null)
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="anniversary">
                Anniversary date (optional)
              </label>
              <input
                id="anniversary"
                type="date"
                value={project.anniversary_date ?? ''}
                onChange={(e) =>
                  updateField('anniversary_date', e.target.value || null)
                }
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="welcome">
                Welcome message
              </label>
              <input
                id="welcome"
                value={project.welcome_message}
                onChange={(e) => updateField('welcome_message', e.target.value)}
                className={inputClass}
                placeholder="You have a surprise waiting for you…"
              />
            </div>
          </div>
        </section>

        {/* Theme */}
        <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">Birthday theme</h2>
          <p className="mt-1 text-sm text-rose-900/60">
            Switching themes never deletes anything you wrote or uploaded.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                onClick={() => updateField('theme', t.id as ThemeId)}
                className={`overflow-hidden rounded-2xl border-2 text-left transition ${
                  project.theme === t.id
                    ? 'border-rose-500 ring-2 ring-rose-200'
                    : 'border-rose-100 hover:border-rose-300'
                }`}
              >
                <div className={`flex h-20 items-center justify-center text-3xl ${t.heroGradient}`}>
                  {t.id === 'romantic-pink' && '💗'}
                  {t.id === 'luxury-black-gold' && '👑'}
                  {t.id === 'cute-anime-love' && '🌸'}
                  {t.id === 'vintage-scrapbook' && '📖'}
                </div>
                <div className="p-3">
                  <p className="text-sm font-bold">{t.name}</p>
                  <p className="text-xs text-rose-900/55">{t.tagline}</p>
                  {project.theme === t.id && (
                    <p className="mt-1 text-xs font-bold text-rose-600">
                      ✓ Selected
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Letter */}
        <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">Romantic letter 💌</h2>
          <p className="mt-1 text-sm text-rose-900/60">
            This opens from an animated envelope and types itself out, word by
            word.
          </p>
          <textarea
            value={project.letter}
            onChange={(e) => updateField('letter', e.target.value)}
            rows={7}
            className={`${inputClass} mt-4 resize-y`}
            placeholder="My dearest…"
          />
          <div className="mt-4">
            <label className={labelClass} htmlFor="final">
              Final surprise message
            </label>
            <textarea
              id="final"
              value={project.final_message}
              onChange={(e) => updateField('final_message', e.target.value)}
              rows={3}
              className={`${inputClass} resize-y`}
              placeholder="Happy birthday — I love you, today and always."
            />
          </div>
        </section>

        {/* Photos */}
        <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">
            Photo gallery 🖼️{' '}
            <span className="text-base font-normal text-rose-900/50">
              ({photos.length}/12)
            </span>
          </h2>
          <p className="mt-1 text-sm text-rose-900/60">
            Photos are compressed in your browser before upload so they load
            fast. JPG, PNG or WebP, up to 5 MB each.
          </p>
          <label className="mt-4 inline-block cursor-pointer rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-300/50">
            {uploading ? 'Uploading…' : '＋ Add photos'}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={uploading || photos.length >= 12}
              onChange={(e) => {
                void onPhotoFiles(e.target.files)
                e.target.value = ''
              }}
            />
          </label>
          {photos.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {photos.map((ph) => (
                <figure
                  key={ph.id}
                  className="overflow-hidden rounded-2xl border border-rose-100 bg-rose-50/50"
                >
                  <img
                    src={ph.public_url}
                    alt={ph.caption || 'Birthday memory'}
                    className="aspect-square w-full object-cover"
                  />
                  <figcaption className="p-2">
                    <input
                      value={ph.caption}
                      onChange={(e) => updateCaption(ph, e.target.value)}
                      placeholder="Add a caption…"
                      className="w-full rounded-lg border border-rose-100 bg-white px-2 py-1.5 text-xs outline-none focus:border-rose-300"
                    />
                    <button
                      onClick={() => deletePhoto(ph)}
                      className="mt-1.5 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove photo
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>

        {/* Balloon messages */}
        <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">
            Balloon surprise messages 🎈{' '}
            <span className="text-base font-normal text-rose-900/50">
              ({messages.length}/8)
            </span>
          </h2>
          <p className="mt-1 text-sm text-rose-900/60">
            Each message hides inside a floating balloon on the surprise page —
            they pop it to reveal it.
          </p>
          <div className="mt-4 flex gap-2">
            <input
              value={newBalloon}
              onChange={(e) => setNewBalloon(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void addBalloon()
              }}
              className={inputClass}
              placeholder="e.g. You make every day feel like a celebration"
              maxLength={140}
            />
            <button
              onClick={() => void addBalloon()}
              disabled={!newBalloon.trim() || messages.length >= 8}
              className="shrink-0 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-5 font-bold text-white disabled:opacity-50"
            >
              Add
            </button>
          </div>
          <ul className="mt-4 space-y-2">
            {messages.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm"
              >
                <span>🎈 {m.text}</span>
                <button
                  onClick={() => deleteBalloon(m.id)}
                  className="shrink-0 font-semibold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Music */}
        <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">
            Background music 🎵
          </h2>
          <p className="mt-1 text-sm text-rose-900/60">
            Music never autoplays. Your loved one taps play when they are
            ready — and can pause it any time.
          </p>
          <select
            value={project.background_music}
            onChange={(e) => updateField('background_music', e.target.value)}
            className={`${inputClass} mt-4`}
          >
            {MUSIC_CHOICES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-rose-900/50">
            Tip: replace the sample track URLs in{' '}
            <code className="rounded bg-rose-50 px-1">src/components/Editor.tsx</code>{' '}
            with your own hosted MP3 links.
          </p>
        </section>

        {/* Preview */}
        <section className="mt-6 mb-4 rounded-3xl border border-rose-100 bg-white p-6 text-center shadow-sm">
          <p className="font-display text-xl font-bold">
            See it exactly as {project.recipient_name || 'they'} will 💗
          </p>
          <p className="mt-1 text-sm text-rose-900/60">
            Preview works even before publishing — only you can see a draft.
          </p>
          <button
            onClick={() => navigate(`/b/${project.public_code}?preview=1`)}
            className="mt-4 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-8 py-3.5 font-bold text-white shadow-lg shadow-rose-300/50"
          >
            Preview the surprise →
          </button>
        </section>
      </main>
    </div>
  )
}
