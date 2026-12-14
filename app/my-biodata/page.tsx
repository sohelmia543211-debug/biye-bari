'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, KeyRound, Pencil, Phone, Search, Trash2 } from 'lucide-react'
import {
  biodataCode,
  districts,
  maritalLabel,
  maritals,
  type PublicBiodata,
} from '@/lib/biodata-options'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'

type EditableBiodata = PublicBiodata & {
  owner_phone?: string
  access_password?: string
}

// পাসওয়ার্ড ভুলে গেলে সাহায্যের জন্য আপনার WhatsApp নম্বর ('+' ছাড়া)
const SUPPORT_WHATSAPP = '8801700000000'

export default function MyBiodataPage() {
  const { lang, l } = useLang()

  const [phoneInput, setPhoneInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [record, setRecord] = useState<EditableBiodata | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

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
            ? `Google লগইনে সমস্যা হয়েছে: ${error.message}`
            : `Google sign-in failed: ${error.message}`,
        )
        setGoogleLoading(false)
      }
    } catch {
      setErrorMsg(
        lang === 'bn'
          ? 'Google লগইন শুরু করা যায়নি। আবার চেষ্টা করুন।'
          : 'Unable to start Google sign-in. Please try again.',
      )
      setGoogleLoading(false)
    }
  }

  const handleFindBiodata = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setStatusMsg('')
    setConfirmDelete(false)

    const cleanPhone = phoneInput.trim()
    const cleanPassword = passwordInput.trim()

    if (!cleanPhone || cleanPassword.length < 8) {
      setErrorMsg(
        lang === 'bn'
          ? 'সঠিক মোবাইল নম্বর এবং কমপক্ষে ৮ ডিজিটের পাসওয়ার্ড দিন।'
          : 'Please enter a valid mobile number and an 8-digit password.',
      )
      return
    }

    // TODO: Supabase `biodata` টেবিল থেকে owner_phone ও access_password মিলিয়ে তথ্য আনুন
    setErrorMsg(
      lang === 'bn'
        ? 'ডাটাবেস কানেক্ট করলে মোবাইল নম্বর ও পাসওয়ার্ড যাচাই করে আপনার বায়োডাটা লোড হবে।'
        : 'Once connected to Supabase, your biodata will load after verifying your phone and password.',
    )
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

  const forgotPasswordUrl = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
    lang === 'bn'
      ? `আসসালামু আলাইকুম, আমি আমার বায়োডাটার পাসওয়ার্ড ভুলে গেছি। নম্বর: ${phoneInput || '---'}`
      : `Assalamu Alaikum, I forgot my biodata password. Phone: ${phoneInput || '---'}`,
  )}`

  return (
    <div className="min-h-dvh bg-[#faf8f3] px-4 py-8 text-stone-800">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-[#124541] transition hover:bg-emerald-50/50"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {lang === 'bn' ? 'হোমপেজে ফিরুন' : 'Back to Home'}
          </Link>
          <span className="text-xs font-medium text-amber-800/80">
            biyebari.live
          </span>
        </div>

        <div className="rounded-3xl border border-amber-900/15 bg-white p-6 shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#103b38]">
            {lang === 'bn' ? 'আমার বায়োডাটা এডিট বা ডিলিট করুন' : 'Edit or Delete My Biodata'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            {lang === 'bn'
              ? 'Google দিয়ে দ্রুত লগইন করুন অথবা মোবাইল নম্বর ও ৮ ডিজিটের পাসওয়ার্ড দিয়ে বায়োডাটা খুঁজে এডিট বা ডিলিট করুন।'
              : 'Sign in quickly with Google, or enter your mobile number and 8-digit password to edit or delete your biodata.'}
          </p>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 sm:w-auto"
            >
              {googleLoading
                ? lang === 'bn'
                  ? 'Google-এ নিয়ে যাওয়া হচ্ছে...'
                  : 'Redirecting to Google...'
                : lang === 'bn'
                  ? 'Google দিয়ে লগইন করুন'
                  : 'Continue with Google'}
            </button>
          </div>

          <form onSubmit={handleFindBiodata} className="mt-5 flex flex-col gap-4 border-t border-stone-100 pt-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *'}</span>
                <div className="relative">
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 pr-9 text-sm outline-none focus:border-[#124541]"
                  />
                  <Phone
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? '৮ ডিজিট পাসওয়ার্ড *' : '8-Digit Password *'}</span>
                <div className="relative">
                  <input
                    type="password"
                    autoComplete="current-password"
                    maxLength={32}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 pr-9 text-sm outline-none focus:border-[#124541]"
                  />
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                </div>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <a
                href={forgotPasswordUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#124541] underline-offset-4 hover:underline"
              >
                {lang === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন? WhatsApp-এ সাহায্য নিন' : 'Forgot password? Get help on WhatsApp'}
              </a>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#124541] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] transition hover:bg-[#0d3532]"
              >
                <Search className="size-4 text-amber-300" aria-hidden="true" />
                {lang === 'bn' ? 'বায়োডাটা খুঁজুন' : 'Find Biodata'}
              </button>
            </div>
          </form>

          {errorMsg && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMsg}
            </p>
          )}

          {statusMsg && (
            <p className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950">
              {statusMsg}
            </p>
          )}
        </div>

        {record && (
          <form
            onSubmit={handleSaveEdit}
            className="flex flex-col gap-4 rounded-3xl border border-amber-900/15 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-serif text-lg font-semibold text-[#124541]">
                {biodataCode(record.id)} — {lang === 'bn' ? 'তথ্য সম্পাদনা' : 'Edit Details'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'নাম' : 'Name'}</span>
                <input
                  type="text"
                  value={record.name}
                  onChange={(e) => setRecord({ ...record, name: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'বয়স' : 'Age'}</span>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={record.age}
                  onChange={(e) => setRecord({ ...record, age: Number(e.target.value) || 18 })}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}</span>
                <select
                  value={record.marital}
                  onChange={(e) =>
                    setRecord({ ...record, marital: e.target.value as EditableBiodata['marital'] })
                  }
                  className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
                >
                  {maritals.map((m) => (
                    <option key={m} value={m}>
                      {l(maritalLabel[m])}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'জেলা' : 'District'}</span>
                <select
                  value={record.district}
                  onChange={(e) => setRecord({ ...record, district: e.target.value })}
                  className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'শিক্ষাগত যোগ্যতা' : 'Education'}</span>
                <input
                  type="text"
                  value={record.education ?? ''}
                  onChange={(e) => setRecord({ ...record, education: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
                <span>{lang === 'bn' ? 'পেশা' : 'Profession'}</span>
                <input
                  type="text"
                  value={record.profession ?? ''}
                  onChange={(e) => setRecord({ ...record, profession: e.target.value })}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
              <span>{lang === 'bn' ? 'নিজের ও পরিবারের সম্পর্কে' : 'About Yourself & Family'}</span>
              <textarea
                rows={3}
                value={record.about ?? ''}
                onChange={(e) => setRecord({ ...record, about: e.target.value })}
                className="rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#124541] px-6 py-2.5 text-sm font-semibold text-[#faf7f0] transition hover:bg-[#0d3532]"
              >
                <Pencil className="size-4 text-amber-300" aria-hidden="true" />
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