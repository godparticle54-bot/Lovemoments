import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined

if (!supabaseUrl || !supabaseAnonKey) {
  // The app still builds and renders without credentials, but Auth and the
  // database will not work until VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
  // are set (see .env.example and README.md).
  console.warn(
    'LoveMoments: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. Set them in .env (local) or in Vercel → Settings → Environment Variables.',
  )
}

export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseAnonKey ?? 'placeholder-anon-key',
)

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
