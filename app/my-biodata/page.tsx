'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { ArrowLeft, Pencil, ShieldCheck, Trash2 } from 'lucide-react'
import {
  biodataCode,
  districts,
  maritalLabel,
  maritals,
  type PublicBiodata,
} from '@/lib/biodata-options'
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

function CoupleEmblemLogo() {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/55 bg-[#FDF8F2] px-3.5 py-1.5 shadow-2xs">
      <svg
        className="size-7 shrink-0"
        viewBox="0 0 64 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Groom (১টা ছেলে — শালীন পাগড়ি/টুপি ও কলারের ছায়া) */}
        <circle cx="20" cy="11" r="5.5" fill="#7A1C24" stroke="#D4AF37" strokeWidth="1.5" />
        <path
          d="M15 8.5C16.5 5.5 23.5 5.5 25 8.5"
          stroke="#D4AF37"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M10 31C10.8 23.5 15 20 20 20C25 20 29.2 23.5 30 31"
          fill="#7A1C24"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M18 20.5L20 24L22 20.5"
          stroke="#F7E7B4"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Center Gold Nikah/Union Spark */}
        <path
          d="M32 14L33.6 17.4L37 19L33.6 20.6L32 24L30.4 20.6L27 19L30.4 17.4L32 14Z"
          fill="#D4AF37"
        />

        {/* Bride (১টা মেয়ে — শালীন হিজাব/ওড়নার ছায়া) */}
        <circle cx="44" cy="11" r="5.5" fill="#7A1C24" stroke="#D4AF37" strokeWidth="1.5" />
        <path
          d="M37.5 13C37.5 8.2 40.4 5.5 44 5.5C47.6 5.5 50.5 8.2 50.5 13C50.5 15.6 49.4 17.5 48 18.6"
          stroke="#D4AF37"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M34 31C34.8 23.5 39 20 44 20C49 20 53.2 23.5 54 31"
          fill="#7A1C24"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-xs font-bold tracking-wide text-[#7A1C24]">
        biyebari.live
      </span>
    </div>
  )
}

export default function MyBiodataPage() {
  const { lang, l } = useLang()

  const [user, setUser] = useState<User | null>(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [record, setRecord] = useState<PublicBiodata | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setUser(data.session?.user ?? null)
      setAuthChecking(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user ?? null)
      setAuthChecking(false)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleGoogleLogin = async () => {
    setErrorMsg('')
    setStatusMsg('')
    setGoogleLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/my-biodata`,
        },
      })

      if (error) {
        setErrorMsg(
          lang === 'bn'
            ? `Google লগইনে সমস্যা হয়েছে: ${error.message}`
            : `Google sign-in failed: ${error.message}`,
        )
        setGoogleLoading(false)
      }
    } catch {
      setErrorMsg(
        lang === 'bn'
          ? 'Google লগইন শুরু করা যায়নি। আবার চেষ্টা করুন।'
          : 'Unable to start Google sign-in. Please try again.',
      )
      setGoogleLoading(false)
    }
  }

  const handleSignOut = async () => {
    setErrorMsg('')
    setStatusMsg('')
    setRecord(null)
    await supabase.auth.signOut()
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!record) return

    setErrorMsg('')
    // TODO: Supabase `biodata` টেবিলের `id` দিয়ে তথ্য update করুন
    setStatusMsg(
      lang === 'bn'
        ? `বায়োডাটা ${biodataCode(record.id)}-এর তথ্য সফলভাবে আপডেট করা হয়েছে।`
        : `Biodata ${biodataCode(record.id)} has been updated.`,
    )
  }

  const handleDeleteBiodata = async () => {
    if (!record) return

    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }

    setErrorMsg('')
    // TODO: Supabase `biodata` টেবিল থেকে `id` দিয়ে delete করুন
    setStatusMsg(
      lang === 'bn'
        ? `বায়োডাটা ${biodataCode(record.id)} ডিলিট করা হয়েছে।`
        : `Biodata ${biodataCode(record.id)} has been deleted.`,
    )
    setRecord(null)
    setConfirmDelete(false)
  }

  return (
    <div className="min-h-dvh bg-[#FDF8F2] px-4 py-8 text-[#2A1418]">
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-white px-4 py-2 text-sm font-semibold text-[#7A1C24] shadow-xs transition hover:bg-[#7A1C24]/5"
          >
            <ArrowLeft className="size-4 text-[#D4AF37]" aria-hidden="true" />
            {lang === 'bn' ? 'হোমপেজে ফিরুন' : 'Back to Home'}
          </Link>

          <CoupleEmblemLogo />
        </div>

        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/45 bg-white shadow-md">
          {/* Top Gold Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#7A1C24] via-[#D4AF37] to-[#7A1C24]" />

          <div className="p-6 sm:p-8">
            <h1 className="font-serif text-2xl font-bold leading-snug text-[#7A1C24] sm:text-3xl">
              {lang === 'bn' ? 'আমার বায়োডাটা' : 'My Biodata'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-[#5C3A40]">
              {lang === 'bn'
                ? 'Google দিয়ে লগইন বা সাইনআপ করুন।'
                : 'Sign in or sign up with Google.'}
            </p>

            {/* Google Login Box */}
            <div className="mt-6 rounded-2xl border border-[#D4AF37]/35 bg-[#FDF8F2] p-5">
              {authChecking ? (
                <div className="py-2 text-center text-sm font-medium text-[#7A1C24]">
                  {lang === 'bn' ? 'সেশন যাচাই করা হচ্ছে...' : 'Checking session...'}
                </div>
              ) : user ? (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF37] bg-[#7A1C24] text-sm font-bold text-[#F7E7B4]">
                      {(user.email?.[0] ?? 'G').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7418]">
                        {lang === 'bn' ? 'লগইন সম্পন্ন' : 'Signed In'}
                      </p>
                      <p className="truncate text-sm font-bold text-[#2A1418]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-xl border border-[#7A1C24]/25 bg-white px-4 py-2 text-xs font-semibold text-[#7A1C24] transition hover:bg-[#7A1C24]/5"
                  >
                    {lang === 'bn' ? 'লগআউট' : 'Sign Out'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={googleLoading}
                    className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-[#D4AF37]/70 bg-white px-5 py-3.5 text-sm font-bold text-[#2A1418] shadow-sm transition hover:border-[#7A1C24] hover:bg-[#FFFDF9] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <GoogleColorIcon />
                    <span>
                      {googleLoading
                        ? lang === 'bn'
                          ? 'Google-এ নিয়ে যাওয়া হচ্ছে...'
                          : 'Redirecting to Google...'
                        : lang === 'bn'
                          ? 'Google দিয়ে লগইন / সাইনআপ'
                          : 'Continue with Google'}
                    </span>
                  </button>

                  <div className="mt-3.5 flex items-center justify-center gap-1.5 text-xs text-[#6E4B52]">
                    <ShieldCheck className="size-4 shrink-0 text-[#C59B27]" aria-hidden="true" />
                    <span>
                      {lang === 'bn' ? 'শুধু Google লগইন' : 'Google sign-in only'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Hadith Note Below Login Box */}
            <div className="mt-5 rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#FDF8F2] to-[#FAF1E4] px-4 py-3.5 text-center">
              <div className="mb-1.5 flex items-center justify-center gap-2">
                <span className="h-px w-8 bg-[#D4AF37]/60" />
                <span className="text-[11px] font-bold tracking-wider text-[#9A7418]">
                  ✦ বিবাহ ও শালীনতা ✦
                </span>
                <span className="h-px w-8 bg-[#D4AF37]/60" />
              </div>
              <p className="text-xs leading-relaxed font-medium text-[#4A262D] sm:text-sm">
                হাদিসে এসেছে, &ldquo;বান্দা যখন বিয়ে করে, তখন সে তার দ্বীনের (ঈমানের) অর্ধেক পূর্ণ করে ফেলে। বাকি অর্ধেকের ব্যাপারে সে যেন আল্লাহকে ভয় করে।&rdquo;{' '}
                <span className="font-semibold text-[#7A1C24]">
                  (শুআবুল ঈমান, বায়হাকি)
                </span>
              </p>
            </div>

            {errorMsg && (
              <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {errorMsg}
              </p>
            )}

            {statusMsg && (
              <p className="mt-4 rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] px-4 py-3 text-sm font-semibold text-[#7A1C24]">
                {statusMsg}
              </p>
            )}
          </div>
        </div>

        {/* Editable Biodata Form (when record is loaded) */}
        {record && (
          <form
            onSubmit={handleSaveEdit}
            className="flex flex-col gap-4 rounded-3xl border border-[#D4AF37]/45 bg-white p-6 shadow-md"
          >
            <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-3">
              <h2 className="font-serif text-lg font-bold text-[#7A1C24]">
                {biodataCode(record.id)} — {lang === 'bn' ? 'তথ্য সম্পাদনা' : 'Edit Details'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
                <span>{lang === 'bn' ? 'নাম' : 'Name'}</span>
                <input
                  type="text"
                  value={record.name}
                  onChange={(e) => setRecord({ ...record, name: e.target.value })}
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
                <span>{lang === 'bn' ? 'বয়স' : 'Age'}</span>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={record.age}
                  onChange={(e) => setRecord({ ...record, age: Number(e.target.value) || 18 })}
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
                <span>{lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}</span>
                <select
                  value={record.marital}
                  onChange={(e) =>
                    setRecord({ ...record, marital: e.target.value as PublicBiodata['marital'] })
                  }
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                >
                  {maritals.map((m) => (
                    <option key={m} value={m}>
                      {l(maritalLabel[m])}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
                <span>{lang === 'bn' ? 'জেলা' : 'District'}</span>
                <select
                  value={record.district}
                  onChange={(e) => setRecord({ ...record, district: e.target.value })}
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
                <span>{lang === 'bn' ? 'শিক্ষাগত যোগ্যতা' : 'Education'}</span>
                <input
                  type="text"
                  value={record.education ?? ''}
                  onChange={(e) => setRecord({ ...record, education: e.target.value })}
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
                <span>{lang === 'bn' ? 'পেশা' : 'Profession'}</span>
                <input
                  type="text"
                  value={record.profession ?? ''}
                  onChange={(e) => setRecord({ ...record, profession: e.target.value })}
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C3A40]">
              <span>{lang === 'bn' ? 'নিজের ও পরিবারের সম্পর্কে' : 'About Yourself & Family'}</span>
              <textarea
                rows={3}
                value={record.about ?? ''}
                onChange={(e) => setRecord({ ...record, about: e.target.value })}
                className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/50 px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
              >
                <Pencil className="size-4 text-[#D4AF37]" aria-hidden="true" />
                {lang === 'bn' ? 'পরিবর্তন সেভ করুন' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={handleDeleteBiodata}
                className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {confirmDelete
                  ? lang === 'bn'
                    ? 'নিশ্চিত ডিলিট করুন'
                    : 'Confirm Delete'
                  : lang === 'bn'
                    ? 'বায়োডাটা ডিলিট করুন'
                    : 'Delete Biodata'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}