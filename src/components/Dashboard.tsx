import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { navigate } from '../lib/router'
import { generatePublicCode, publicUrl, copyText } from '../lib/utils'
import { getTheme } from '../lib/themes'
import type { BirthdayProject } from '../lib/types'
import { emptyProject } from '../lib/types'

export default function Dashboard() {
  const { user, signOut, loading } = useAuth()
  const [projects, setProjects] = useState<BirthdayProject[]>([])
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<BirthdayProject | null>(
    null,
  )

  useEffect(() => {
    if (loading) return
    if (!user) {
      navigate('/login')
      return
    }
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user])

  async function load() {
    setFetching(true)
    setError(null)
    const { data, error } = await supabase
      .from('birthday_projects')
      .select('*')
      .order('updated_at', { ascending: false })
    setFetching(false)
    if (error) setError(error.message)
    else setProjects((data ?? []) as BirthdayProject[])
  }

  async function createProject() {
    if (!user) return
    setBusyId('new')
    const { data, error } = await supabase
      .from('birthday_projects')
      .insert(emptyProject(user.id, generatePublicCode()))
      .select()
      .single()
    setBusyId(null)
    if (error || !data) {
      setError(error?.message ?? 'Could not create a project.')
      return
    }
    navigate(`/edit/${(data as BirthdayProject).id}`)
  }

  async function togglePublish(p: BirthdayProject) {
    setBusyId(p.id)
    const { error } = await supabase
      .from('birthday_projects')
      .update({ published: !p.published })
      .eq('id', p.id)
    setBusyId(null)
    if (error) {
      setError(error.message)
      return
    }
    setProjects((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, published: !p.published } : x)),
    )
    setNotice(
      p.published
        ? 'Unpublished — the link no longer opens.'
        : 'Published ✓ Your surprise is live!',
    )
    window.setTimeout(() => setNotice(null), 4000)
  }

  async function duplicateProject(p: BirthdayProject) {
    if (!user) return
    setBusyId(p.id)
    const { data: copy, error } = await supabase
      .from('birthday_projects')
      .insert({
        user_id: user.id,
        public_code: generatePublicCode(),
        recipient_name: p.recipient_name,
        sender_name: p.sender_name,
        birthday_date: p.birthday_date,
        anniversary_date: p.anniversary_date,
        welcome_message: p.welcome_message,
        letter: p.letter,
        final_message: p.final_message,
        background_music: p.background_music,
        theme: p.theme,
        published: false,
      })
      .select()
      .single()
    setBusyId(null)
    if (error || !copy) {
      setError(error?.message ?? 'Could not duplicate the project.')
      return
    }
    setProjects((prev) => [copy as BirthdayProject, ...prev])
  }

  async function deleteProject(p: BirthdayProject) {
    setBusyId(p.id)
    const { error } = await supabase
      .from('birthday_projects')
      .delete()
      .eq('id', p.id)
    setBusyId(null)
    setDeleteTarget(null)
    if (error) {
      setError(error.message)
      return
    }
    setProjects((prev) => prev.filter((x) => x.id !== p.id))
  }

  async function copyLink(p: BirthdayProject) {
    const ok = await copyText(publicUrl(p.public_code))
    if (ok) {
      setCopiedId(p.id)
      window.setTimeout(() => setCopiedId((c) => (c === p.id ? null : c)), 2500)
    } else {
      setError('Copy failed — long-press the link field to copy it manually.')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-rose-900/60">
        Loading…
      </div>
    )
  }
  if (!user) return null

  return (
    <div className="min-h-screen bg-[#fff9f2]">
      <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <span className="text-2xl">💗</span>
            <span className="font-display text-xl font-bold">
              Love<span className="text-rose-500">Moments</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-rose-900/60 sm:block">
              {user.email}
            </span>
            <button
              onClick={async () => {
                await signOut()
                navigate('/')
              }}
              className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold md:text-4xl">
              Your surprises 💗
            </h1>
            <p className="mt-1.5 text-sm text-rose-900/60">
              Create, edit and share birthday surprises for the people you
              love.
            </p>
          </div>
          <button
            onClick={createProject}
            disabled={busyId === 'new'}
            className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 font-bold text-white shadow-lg shadow-rose-300/50 transition hover:from-rose-600 hover:to-pink-600 disabled:opacity-60"
          >
            {busyId === 'new' ? 'Creating…' : '＋ Create Your Surprise'}
          </button>
        </div>

        {notice && (
          <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {notice}
          </p>
        )}
        {error && (
          <p className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        {fetching ? (
          <p className="mt-10 text-center text-rose-900/50">
            Loading your surprises…
          </p>
        ) : projects.length === 0 ? (
          <div className="mt-10 rounded-3xl border-2 border-dashed border-rose-200 bg-white/70 px-6 py-14 text-center">
            <p className="text-5xl">🎁</p>
            <p className="font-display mt-4 text-2xl font-bold">
              No surprises yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-rose-900/60">
              Your first surprise is one tap away. Add their name, write your
              letter, pick a theme — and share one beautiful link.
            </p>
            <button
              onClick={createProject}
              className="mt-6 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 font-bold text-white shadow-lg shadow-rose-300/50"
            >
              Create Your First Surprise ♥
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => {
              const theme = getTheme(p.theme)
              const busy = busyId === p.id
              return (
                <article
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-sm"
                >
                  <div className={`px-5 pt-5 pb-4 ${theme.heroGradient}`}>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-xl font-bold">
                        {p.recipient_name || 'Untitled surprise'}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          p.published
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {p.published ? '● Published' : '○ Draft'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-rose-900/55">
                      {theme.name}
                      {p.birthday_date
                        ? ` · 🎂 ${new Date(p.birthday_date + 'T00:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-5">
                    {p.published && (
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold tracking-wide text-rose-900/50 uppercase">
                          Share link
                        </label>
                        <input
                          readOnly
                          value={publicUrl(p.public_code)}
                          onFocus={(e) => e.target.select()}
                          className="w-full rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2.5 text-xs text-rose-900"
                        />
                      </div>
                    )}
                    <div className="mt-1 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => navigate(`/edit/${p.id}`)}
                        className="rounded-full border border-rose-200 px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => togglePublish(p)}
                        disabled={busy}
                        className={`rounded-full px-3 py-2.5 text-sm font-bold text-white disabled:opacity-60 ${
                          p.published
                            ? 'bg-zinc-500 hover:bg-zinc-600'
                            : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600'
                        }`}
                      >
                        {busy
                          ? 'Saving…'
                          : p.published
                            ? 'Unpublish'
                            : 'Publish ♥'}
                      </button>
                      {p.published && (
                        <>
                          <button
                            onClick={() => copyLink(p)}
                            className="rounded-full bg-rose-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
                          >
                            {copiedId === p.id ? 'Copied ✓' : '📋 Copy link'}
                          </button>
                          <a
                            href={publicUrl(p.public_code)}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-rose-200 px-3 py-2.5 text-center text-sm font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            Open it to test ↗
                          </a>
                        </>
                      )}
                      <button
                        onClick={() => duplicateProject(p)}
                        disabled={busy}
                        className="rounded-full border border-rose-200 px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        disabled={busy}
                        className="rounded-full border border-rose-200 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <p className="font-display text-xl font-bold">
              Delete this surprise?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-rose-900/65">
              “{deleteTarget.recipient_name || 'Untitled surprise'}” and its
              photos and messages will be permanently deleted. This cannot be
              undone.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-full border border-rose-200 py-3 text-sm font-semibold text-rose-600"
              >
                Keep it
              </button>
              <button
                onClick={() => deleteProject(deleteTarget)}
                className="flex-1 rounded-full bg-red-600 py-3 text-sm font-bold text-white"
              >
                Delete forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
