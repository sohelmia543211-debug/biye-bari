'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'

function GoogleColorIcon() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.54-1.14 2.85-2.4 3.72v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.72z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  )
}

function LoginCard() {
  const { lang } = useLang()
  const router = useRouter()
  const searchParams = useSearchParams()

  const rawNext = searchParams.get('next') || '/'
  const nextPath = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'
  const authError = searchParams.get('error')

  const [checkingSession, setCheckingSession] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!authError) return
    setErrorMsg(
      lang === 'bn'
        ? authError === 'config_missing'
          ? 'সার্ভার কনফিগারেশন (Supabase env) ঠিক নেই।'
          : 'Google লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।'
        : authError === 'config_missing'
          ? 'Supabase configuration is missing.'
          : 'Google sign-in could not be completed. Please try again.',
    )
  }, [authError, lang])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      if (session?.user) {
        router.replace(nextPath)
        return
      }
      setCheckingSession(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (session?.user) {
        router.replace(nextPath)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [nextPath, router])

  const handleGoogleLogin = async () => {
    if (submitting) return
    setSubmitting(true)
    setErrorMsg('')

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      })

      if (error) {
        setErrorMsg(
          lang === 'bn'
            ? `Google লগইনে সমস্যা হয়েছে: ${error.message}`
            : `Google sign-in failed: ${error.message}`,
        )
        setSubmitting(false)
      }
    } catch {
      setErrorMsg(
        lang === 'bn'
          ? 'Google লগইন শুরু করা যায়নি। আবার চেষ্টা করুন।'
          : 'Unable to start Google sign-in. Please try again.',
      )
      setSubmitting(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#D4AF37]/45 bg-white px-5 py-3.5 text-sm font-semibold text-[#7A1C24] shadow-xs">
        <Loader2 className="size-4 animate-spin text-[#C59B27]" aria-hidden="true" />
        <span>{lang === 'bn' ? 'সেশন যাচাই হচ্ছে...' : 'Checking session...'}</span>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-white shadow-xl">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#7A1C24] via-[#D4AF37] to-[#7A1C24]" />

      <div className="p-6 text-center sm:p-8">
        <img
          src="/logo.png"
          alt="biyebari logo"
          className="mx-auto size-16 rounded-2xl border border-[#D4AF37]/55 bg-[#FDF8F2] object-contain p-1 shadow-xs"
        />

        <h1 className="mt-4 font-serif text-2xl font-bold text-[#7A1C24] sm:text-3xl">
          biyebari.live
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#5C3A40]">
          {lang === 'bn'
            ? 'ফিল্টার, বায়োডাটা বিস্তারিত, বায়োডাটা যোগ বা শপ/সার্ভিস বুকিংয়ের জন্য Google দিয়ে লগইন করুন।'
            : 'Sign in with Google to filter, view biodata details, add biodata, or book services.'}
        </p>

        <div className="mt-6 rounded-2xl border border-[#D4AF37]/35 bg-[#FDF8F2] p-4">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#D4AF37]/70 bg-white px-5 py-3.5 text-sm font-bold text-[#2A1418] shadow-xs transition hover:border-[#7A1C24] hover:bg-[#FFFDF9] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="size-5 animate-spin text-[#7A1C24]" aria-hidden="true" />
            ) : (
              <GoogleColorIcon />
            )}
            <span>
              {submitting
                ? lang === 'bn'
                  ? 'Google-এ নিয়ে যাওয়া হচ্ছে...'
                  : 'Redirecting to Google...'
                : lang === 'bn'
                  ? 'Google দিয়ে লগইন / সাইনআপ'
                  : 'Continue with Google'}
            </span>
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#6E4B52]">
            <ShieldCheck className="size-4 shrink-0 text-[#C59B27]" aria-hidden="true" />
            <span>{lang === 'bn' ? 'শুধু Google লগইন' : 'Google sign-in only'}</span>
          </div>
        </div>

        {errorMsg && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            {errorMsg}
          </p>
        )}

        <div className="mt-5 rounded-2xl border border-[#D4AF37]/35 bg-[#FDF8F2] px-4 py-3 text-xs leading-relaxed text-[#4A262D]">
          হাদিসে এসেছে, &ldquo;বান্দা যখন বিয়ে করে, তখন সে তার দ্বীনের অর্ধেক পূর্ণ করে ফেলে।&rdquo;{' '}
          <span className="font-semibold text-[#7A1C24]">(বায়হাকি)</span>
        </div>

        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C3A40] transition hover:text-[#7A1C24] sm:text-sm"
        >
          <ArrowLeft className="size-4 text-[#D4AF37]" aria-hidden="true" />
          <span>{lang === 'bn' ? 'হোমপেজে ফিরুন' : 'Back to Home'}</span>
        </Link>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#FDF8F2] px-4 py-8 text-[#2A1418]">
      <Suspense
        fallback={
          <div className="flex items-center gap-2 rounded-2xl border border-[#D4AF37]/45 bg-white px-5 py-3.5 text-sm font-semibold text-[#7A1C24]">
            <Loader2 className="size-4 animate-spin text-[#C59B27]" aria-hidden="true" />
            <span>লোড হচ্ছে...</span>
          </div>
        }
      >
        <LoginCard />
      </Suspense>
    </main>
  )
}