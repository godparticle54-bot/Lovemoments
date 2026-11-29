import { useState, type FormEvent } from 'react'
import { useAuth } from '../lib/auth'
import { navigate } from '../lib/router'
import { inputClass, labelClass } from './ui'

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,#ffe4ea_0%,#fff5f7_55%,#fff9f2_100%)] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-rose-100 bg-white/90 p-8 shadow-2xl shadow-rose-200/60">
        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2"
        >
          <span className="text-2xl">💗</span>
          <span className="font-display text-xl font-bold">
            Love<span className="text-rose-500">Moments</span>
          </span>
        </button>
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        <p className="mt-1.5 text-sm text-rose-900/60">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { signIn, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) {
    navigate('/dashboard')
    return null
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await signIn(email.trim(), password)
    setBusy(false)
    if (error) setError(error)
    else navigate('/dashboard')
  }

  return (
    <AuthShell
      title="Welcome back 💗"
      subtitle="Log in to your dashboard and your surprises."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </div>
        {error && (
          <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 py-3.5 font-bold text-white shadow-lg shadow-rose-300/50 transition hover:from-rose-600 hover:to-pink-600 disabled:opacity-60"
        >
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <div className="mt-5 flex items-center justify-between text-sm">
        <button
          onClick={() => navigate('/reset-password')}
          className="font-semibold text-rose-600 hover:underline"
        >
          Forgot password?
        </button>
        <button
          onClick={() => navigate('/register')}
          className="font-semibold text-rose-600 hover:underline"
        >
          Create an account →
        </button>
      </div>
    </AuthShell>
  )
}

export function RegisterPage() {
  const { signUp, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  if (user) {
    navigate('/dashboard')
    return null
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    setError(null)
    const { error } = await signUp(email.trim(), password)
    setBusy(false)
    if (error) setError(error)
    else setDone(true)
  }

  return (
    <AuthShell
      title="Create your free account"
      subtitle="Free forever. No card, no subscription — just love."
    >
      {done ? (
        <div className="rounded-2xl bg-rose-50 p-5 text-center">
          <p className="text-4xl">💌</p>
          <p className="font-display mt-3 text-xl font-bold">
            Check your inbox!
          </p>
          <p className="mt-2 text-sm leading-relaxed text-rose-900/65">
            We sent a confirmation link to <strong>{email}</strong>. Tap it,
            then log in and start your first surprise.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="mt-4 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 text-sm font-bold text-white"
          >
            Go to log in →
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={labelClass} htmlFor="reg-email">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="reg-confirm">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
              placeholder="Repeat your password"
              autoComplete="new-password"
            />
          </div>
          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 py-3.5 font-bold text-white shadow-lg shadow-rose-300/50 transition hover:from-rose-600 hover:to-pink-600 disabled:opacity-60"
          >
            {busy ? 'Creating your account…' : 'Create free account ♥'}
          </button>
          <p className="text-center text-xs text-rose-900/50">
            By creating an account you agree to use LoveMoments kindly — for
            love, not spam.
          </p>
        </form>
      )}
      <div className="mt-5 text-center text-sm">
        <button
          onClick={() => navigate('/login')}
          className="font-semibold text-rose-600 hover:underline"
        >
          Already have an account? Log in →
        </button>
      </div>
    </AuthShell>
  )
}

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await resetPassword(email.trim())
    setBusy(false)
    if (error) setError(error)
    else setDone(true)
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We will email you a link to choose a new password."
    >
      {done ? (
        <div className="rounded-2xl bg-rose-50 p-5 text-center">
          <p className="text-4xl">📬</p>
          <p className="mt-3 text-sm leading-relaxed text-rose-900/65">
            If an account exists for <strong>{email}</strong>, a reset link is
            on its way. Check your inbox (and spam folder).
          </p>
          <button
            onClick={() => navigate('/login')}
            className="mt-4 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 text-sm font-bold text-white"
          >
            Back to log in →
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={labelClass} htmlFor="reset-email">
              Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 py-3.5 font-bold text-white shadow-lg shadow-rose-300/50 disabled:opacity-60"
          >
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
