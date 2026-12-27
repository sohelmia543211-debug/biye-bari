import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

function safeNextPath(rawNext: string | null): string {
  if (!rawNext) return '/'
  if (!rawNext.startsWith('/') || rawNext.startsWith('//')) return '/'
  return rawNext
}

function getRedirectOrigin(request: NextRequest): string {
  const url = new URL(request.url)
  const forwardedHost = request.headers.get('x-forwarded-host')
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`
  }

  return url.origin
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const origin = getRedirectOrigin(request)
  const code = searchParams.get('code')
  const oauthError = searchParams.get('error')
  const next = safeNextPath(searchParams.get('next'))

  if (oauthError) {
    return NextResponse.redirect(
      `${origin}/login?next=${encodeURIComponent(next)}&error=${encodeURIComponent(oauthError)}`,
    )
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    'https://qclkmazxlstcutzjzttvd.supabase.co'

  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    'sb_publishable_GxiV7X6RxhqBw89fYPhYOw_ueERucqs'

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?next=${encodeURIComponent(next)}&error=missing_code`,
    )
  }

  const cookieStore = await cookies()
  const response = NextResponse.redirect(`${origin}${next}`)

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        } catch {
          // Ignore cookie write errors in read-only contexts
        }
      },
    },
  })

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (!error && data.user) {
    try {
      await supabase.from('users').upsert(
        {
          id: data.user.id,
          email: data.user.email,
          full_name:
            data.user.user_metadata?.full_name ||
            data.user.user_metadata?.name ||
            null,
          avatar_url:
            data.user.user_metadata?.avatar_url ||
            data.user.user_metadata?.picture ||
            null,
        },
        { onConflict: 'id' },
      )
    } catch {
      // Do not block login if profile upsert fails
    }

    return response
  }

  return NextResponse.redirect(
    `${origin}/login?next=${encodeURIComponent(next)}&error=auth_failed`,
  )
}