import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
  'https://qclkmazxlstcutzjzttvd.supabase.co'

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  'sb_publishable_GxiV7X6RxhqBw89fYPhYOw_ueERucqs'

let browserClient: SupabaseClient | undefined

export const supabase: SupabaseClient =
  browserClient ??
  (browserClient = createBrowserClient(supabaseUrl, supabaseAnonKey))