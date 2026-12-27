'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { ArrowLeft, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  biodataCode,
  districts,
  maritalLabel,
  maritals,
  type PublicBiodata,
} from '@/lib/biodata-options'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'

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
        <path
          d="M32 14L33.6 17.4L37 19L33.6 20.6L32 24L30.4 20.6L27 19L30.4 17.4L32 14Z"
          fill="#D4AF37"
        />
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
  const router = useRouter()

  const [user, setUser] = useState<User | null>(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [loadingRecord, setLoadingRecord] = useState(false)
  const [record, setRecord] = useState<PublicBiodata | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const sessionUser = data.session?.user ?? null
      setUser(sessionUser)
      setAuthChecking(false)

      if (!sessionUser) {
        router.replace('/login?next=/my-biodata')
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const sessionUser = session?.user ?? null
      setUser(sessionUser)
      setAuthChecking(false)

      if (!sessionUser) {
        router.replace('/login?next=/my-biodata')
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [router])

  useEffect(() => {
    if (!user) return
    let active = true

    async function loadMyBiodata() {
      setLoadingRecord(true)
      setErrorMsg('')

      const { data, error } = await supabase
        .from('biodata')
        .select('*')
        .eq('user_id', user!.id)
        .order('id', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (!active) return

      if (error) {
        setErrorMsg(
          lang === 'bn'
            ? 'আপনার বায়োডাটা লোড করতে সমস্যা হয়েছে।'
            : 'Failed to load your biodata.',
        )
      } else {
        setRecord((data as PublicBiodata | null) ?? null)
      }

      setLoadingRecord(false)
    }

    loadMyBiodata()

    return () => {
      active = false
    }
  }, [user, lang])

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!record || !user || saving) return

    setSaving(true)
    setErrorMsg('')
    setStatusMsg('')

    const { error } = await supabase
      .from('biodata')
      .update({
        name: record.name,
        age: record.age,
        marital: record.marital,
        district: record.district,
        education: record.education,
        profession: record.profession,
        about: record.about,
      })
      .eq('id', record.id)
      .eq('user_id', user.id)

    setSaving(false)

    if (error) {
      setErrorMsg(
        lang === 'bn'
          ? 'তথ্য আপডেট করা যায়নি। আবার চেষ্টা করুন।'
          : 'Could not update biodata. Please try again.',
      )
      return
    }

    setStatusMsg(
      lang === 'bn'
        ? `বায়োডাটা ${biodataCode(record.id)}-এর তথ্য সফলভাবে আপডেট করা হয়েছে।`
        : `Biodata ${biodataCode(record.id)} has been updated.`,
    )
  }

  const handleDeleteBiodata = async () => {
    if (!record || !user) return

    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }

    setErrorMsg('')
    setStatusMsg('')

    const { error } = await supabase
      .from('biodata')
      .delete()
      .eq('id', record.id)
      .eq('user_id', user.id)

    if (error) {
      setErrorMsg(
        lang === 'bn'
          ? 'বায়োডাটা ডিলিট করা যায়নি।'
          : 'Failed to delete biodata.',
      )
      return
    }

    setStatusMsg(
      lang === 'bn'
        ? `বায়োডাটা ${biodataCode(record.id)} ডিলিট করা হয়েছে।`
        : `Biodata ${biodataCode(record.id)} has been deleted.`,
    )
    setRecord(null)
    setConfirmDelete(false)
  }

  if (authChecking || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FDF8F2] px-4 text-[#7A1C24]">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#D4AF37]/45 bg-white px-5 py-3.5 text-sm font-semibold shadow-2xs">
          <Loader2 className="size-4 animate-spin text-[#C59B27]" aria-hidden="true" />
          <span>{lang === 'bn' ? 'লগইন পেজে নিয়ে যাওয়া হচ্ছে...' : 'Redirecting to login...'}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#FDF8F2] px-4 py-8 text-[#2A1418]">
      <div className="mx-auto flex max-w-xl flex-col gap-6">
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

        <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/45 bg-white shadow-md">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#7A1C24] via-[#D4AF37] to-[#7A1C24]" />

          <div className="p-6 sm:p-8">
            <h1 className="font-serif text-2xl font-bold leading-snug text-[#7A1C24] sm:text-3xl">
              {lang === 'bn' ? 'আমার বায়োডাটা' : 'My Biodata'}
            </h1>
            <p className="mt-1 text-xs font-medium text-[#5C3A40]">{user.email}</p>

            {loadingRecord ? (
              <div className="mt-6 flex items-center gap-2 text-sm text-[#5C3A40]">
                <Loader2 className="size-4 animate-spin text-[#7A1C24]" aria-hidden="true" />
                <span>{lang === 'bn' ? 'বায়োডাটা লোড হচ্ছে...' : 'Loading biodata...'}</span>
              </div>
            ) : !record ? (
              <div className="mt-6 rounded-2xl border border-[#D4AF37]/40 bg-[#FDF8F2] p-5 text-center">
                <p className="text-sm font-medium text-[#4A262D]">
                  {lang === 'bn'
                    ? 'আপনার অ্যাকাউন্টে এখনো কোনো বায়োডাটা যোগ করা হয়নি।'
                    : 'No biodata is linked to your account yet.'}
                </p>
                <Link
                  href="/add-biodata"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
                >
                  <Plus className="size-4 text-[#D4AF37]" aria-hidden="true" />
                  {lang === 'bn' ? 'বায়োডাটা যোগ করুন' : 'Add Biodata'}
                </Link>
              </div>
            ) : null}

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
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A] disabled:opacity-60"
              >
                <Pencil className="size-4 text-[#D4AF37]" aria-hidden="true" />
                {saving
                  ? lang === 'bn'
                    ? 'সেভ হচ্ছে...'
                    : 'Saving...'
                  : lang === 'bn'
                    ? 'পরিবর্তন সেভ করুন'
                    : 'Save Changes'}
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