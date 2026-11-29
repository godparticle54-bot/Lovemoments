import { AuthProvider } from './lib/auth'
import { matchRoute, navigate, useRoute } from './lib/router'
import Home from './components/Home'
import { LoginPage, RegisterPage, ResetPasswordPage } from './components/AuthPages'
import Dashboard from './components/Dashboard'
import Editor from './components/Editor'
import Recipient from './components/Recipient'

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-rose-50 px-4">
      <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
        <p className="text-5xl">💗</p>
        <h1 className="font-display mt-4 text-2xl font-bold">
          This page doesn't exist
        </h1>
        <p className="mt-2 text-sm text-rose-900/60">
          The link may be mistyped, or the page may have moved.
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-6 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 font-bold text-white"
        >
          Go home →
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const path = useRoute()

  let page: React.ReactNode
  if (path === '/') page = <Home />
  else if (path === '/login') page = <LoginPage />
  else if (path === '/register') page = <RegisterPage />
  else if (path === '/reset-password') page = <ResetPasswordPage />
  else if (path === '/dashboard') page = <Dashboard />
  else if (matchRoute(path, '/edit/:id'))
    page = <Editor projectId={matchRoute(path, '/edit/:id')!.id} />
  else if (matchRoute(path, '/b/:code'))
    page = <Recipient code={matchRoute(path, '/b/:code')!.code} />
  else page = <NotFound />

  return <AuthProvider>{page}</AuthProvider>
}
