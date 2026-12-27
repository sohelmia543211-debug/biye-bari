'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import {
  Building2,
  Languages,
  MapPin,
  PhoneCall,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'
import { biodataCode, type PublicBiodata } from '@/lib/biodata-options'
import {
  FilterBar,
  defaultFilters,
  type Filters,
  type ProfessionFilter,
} from './filter-bar'
import { BiodataCard } from './biodata-card'
import { BiodataDetail } from './biodata-detail'
import { Modal } from './modal'

type TrackFilter = 'all' | 'madrasa' | 'college_uni' | 'career'

function matchesTrack(item: PublicBiodata, track: TrackFilter): boolean {
  if (track === 'all') return true
  const text = `${item.education ?? ''} ${item.profession ?? ''}`.toLowerCase()

  if (track === 'madrasa') {
    return (
      text.includes('মাদ্রাসা') ||
      text.includes('দাওরা') ||
      text.includes('কামিল') ||
      text.includes('ফাজিল') ||
      text.includes('আলিম') ||
      text.includes('ইমাম') ||
      text.includes('খতিব') ||
      text.includes('madrasa')
    )
  }

  if (track === 'college_uni') {
    return (
      text.includes('কলেজ') ||
      text.includes('ভার্সিটি') ||
      text.includes('বিশ্ববিদ্যালয়') ||
      text.includes('অনার্স') ||
      text.includes('b.sc') ||
      text.includes('bsc') ||
      text.includes('m.a') ||
      text.includes('ma') ||
      text.includes('bba') ||
      text.includes('mba') ||
      text.includes('university') ||
      text.includes('college')
    )
  }

  return !matchesTrack(item, 'madrasa') && !matchesTrack(item, 'college_uni')
}

function matchesProfession(item: PublicBiodata, category: ProfessionFilter): boolean {
  if (category === 'all') return true
  const text = `${item.profession ?? ''} ${item.education ?? ''}`.toLowerCase()

  if (category === 'student') {
    return (
      text.includes('শিক্ষার্থী') ||
      text.includes('ছাত্র') ||
      text.includes('ছাত্রী') ||
      text.includes('অধ্যয়নরত') ||
      text.includes('student')
    )
  }
  if (category === 'govt_job') {
    return (
      text.includes('সরকারি') ||
      text.includes('বিসিএস') ||
      text.includes('bcs') ||
      text.includes('govt') ||
      text.includes('government')
    )
  }
  if (category === 'private_job') {
    return (
      text.includes('বেসরকারি') ||
      text.includes('চাকরি') ||
      text.includes('ইঞ্জিনিয়ার') ||
      text.includes('ব্যাংকার') ||
      text.includes('ডাক্তার') ||
      text.includes('engineer') ||
      text.includes('private') ||
      text.includes('corporate')
    )
  }
  if (category === 'business') {
    return (
      text.includes('ব্যবসা') ||
      text.includes('উদ্যোক্তা') ||
      text.includes('business') ||
      text.includes('entrepreneur')
    )
  }
  if (category === 'teacher_alim') {
    return (
      text.includes('শিক্ষক') ||
      text.includes('অধ্যাপক') ||
      text.includes('আলেম') ||
      text.includes('ইমাম') ||
      text.includes('খতিব') ||
      text.includes('মুফতি') ||
      text.includes('teacher')
    )
  }
  if (category === 'expat') {
    return (
      text.includes('প্রবাসী') ||
      text.includes('সৌদি') ||
      text.includes('দুবাই') ||
      text.includes('কাতার') ||
      text.includes('লন্ডন') ||
      text.includes('আমেরিকা') ||
      text.includes('expat') ||
      text.includes('abroad')
    )
  }
  return true
}

function BrandShowcaseCard({ lang }: { lang: 'bn' | 'en' }) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/50 bg-[#FDF8F2] px-3.5 py-2.5 shadow-sm sm:gap-4 sm:px-5 sm:py-3">
        <img
          src="/logo.png"
          alt="biyebari logo"
          className="h-12 w-12 shrink-0 rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2] object-contain p-1 sm:h-14 sm:w-14"
        />

        <div className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#7A1C24] sm:text-sm">
            <Sparkles className="size-3.5 shrink-0 text-[#C59B27]" aria-hidden="true" />
            <span className="truncate">
              {lang === 'bn'
                ? 'পবিত্র নিকাহ • শালীনতা • বরকত'
                : 'Sacred Nikah • Modesty • Barakah'}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#5C3A40] sm:text-xs">
            {lang === 'bn'
              ? 'বায়োডাটা ফ্রি • শুধু মুসলিম পাত্র-পাত্রী • ছবি ছাড়া শালীন মাধ্যম'
              : 'Free biodata • Muslims only • Modest & photo-free'}
          </p>
        </div>
      </div>
    </div>
  )
}

export function BiodataApp({ items }: { items: PublicBiodata[] }) {
  const { t, lang, toggle } = useLang()
  const router = useRouter()

  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [track, setTrack] = useState<TrackFilter>('all')
  const [selected, setSelected] = useState<PublicBiodata | null>(null)
  const [checkingAuthForAdd, setCheckingAuthForAdd] = useState(false)

  const [contactTarget, setContactTarget] = useState<PublicBiodata | null>(null)
  const [senderName, setSenderName] = useState('')
  const [senderPhone, setSenderPhone] = useState('')
  const [senderNote, setSenderNote] = useState('')
  const [requestSentMsg, setRequestSentMsg] = useState('')

  const [serviceModal, setServiceModal] = useState<'shop' | 'services' | null>(null)
  const [serviceName, setServiceName] = useState('')
  const [servicePhone, setServicePhone] = useState('')
  const [serviceDetails, setServiceDetails] = useState('')
  const [serviceSentMsg, setServiceSentMsg] = useState('')

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      setUser(session?.user ?? null)
      setAuthReady(true)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user ?? null)
      setAuthReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const goToLogin = (nextPath = '/') => {
    router.push(`/login?next=${encodeURIComponent(nextPath)}`)
  }

  const getActiveUser = async (): Promise<User | null> => {
    if (user) return user
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
        setAuthReady(true)
        return session.user
      }
    } catch {
      // ignore session lookup failure and fall back to login
    }
    return null
  }

  const ensureLoginOrRedirect = async (
    nextPath = '/',
    onAuthenticated?: (activeUser: User) => void,
  ): Promise<boolean> => {
    const activeUser = await getActiveUser()
    if (!activeUser) {
      goToLogin(nextPath)
      return false
    }
    onAuthenticated?.(activeUser)
    return true
  }

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    return items.filter(
      (i) =>
        matchesTrack(i, track) &&
        matchesProfession(i, filters.professionCategory) &&
        (filters.gender === 'all' || i.gender === filters.gender) &&
        (filters.religion === 'all' || i.religion === filters.religion) &&
        (filters.marital === 'all' || i.marital === filters.marital) &&
        (filters.district === 'all' || i.district === filters.district) &&
        i.age >= filters.ageMin &&
        i.age <= filters.ageMax &&
        (!q ||
          [i.name, i.profession, i.education, i.district, biodataCode(i.id)].some((v) =>
            (v ?? '').toLowerCase().includes(q),
          )),
    )
  }, [items, filters, track])

  const count =
    lang === 'bn'
      ? filtered.length.toLocaleString('bn-BD')
      : String(filtered.length)

  const openAdd = async () => {
    if (checkingAuthForAdd) return
    setCheckingAuthForAdd(true)
    try {
      const activeUser = await getActiveUser()
      if (activeUser) {
        router.push('/add-biodata')
        return
      }
      goToLogin('/add-biodata')
    } finally {
      setCheckingAuthForAdd(false)
    }
  }

  const handleMyBiodataClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (user) return
    e.preventDefault()
    const activeUser = await getActiveUser()
    if (activeUser) {
      router.push('/my-biodata')
      return
    }
    goToLogin('/my-biodata')
  }

  const handleSendContactRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await ensureLoginOrRedirect('/')
    if (!ok) return
    if (!contactTarget || !senderName.trim() || !senderPhone.trim()) return
    const code = biodataCode(contactTarget.id)
    setRequestSentMsg(
      lang === 'bn'
        ? `অনুরোধ গৃহীত হয়েছে। আমাদের টিম বায়োডাটা ${code}-এর অভিভাবকের সাথে ফোনে কথা বলবে। কারও নম্বর সরাসরি প্রকাশ করা হয় না; দুই পক্ষ রাজি হলে সমন্বয়ের ধাপ জানানো হবে।`
        : `Request received. Our team will call the guardian of biodata ${code}. Numbers stay private; coordination details are shared only if both families agree.`,
    )
    setSenderName('')
    setSenderPhone('')
    setSenderNote('')
  }

  const handleServiceInquiry = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await ensureLoginOrRedirect('/')
    if (!ok) return
    if (!serviceModal || !serviceName.trim() || !servicePhone.trim()) return
    setServiceSentMsg(
      lang === 'bn'
        ? serviceModal === 'shop'
          ? 'বিয়েবাড়ি শপের অনুসন্ধান গ্রহণ করা হয়েছে। কিশোরগঞ্জে আমাদের টিম শীঘ্রই যোগাযোগ করবে।'
          : 'বিয়েবাড়ি সার্ভিসের বুকিং/তথ্য অনুরোধ গ্রহণ করা হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।'
        : 'Your inquiry has been received. Our Kishoreganj team will reach out shortly.',
    )
    setServiceName('')
    setServicePhone('')
    setServiceDetails('')
  }

  const trackTabs: { key: TrackFilter; label: string }[] = [
    { key: 'all', label: lang === 'bn' ? 'সব বায়োডাটা' : 'All biodata' },
    { key: 'college_uni', label: lang === 'bn' ? 'কলেজ / ভার্সিটি' : 'College / Uni' },
    { key: 'madrasa', label: lang === 'bn' ? 'মাদ্রাসা' : 'Madrasa' },
    { key: 'career', label: lang === 'bn' ? 'চাকরি / ব্যবসা' : 'Job / Business' },
  ]

  return (
    <div className="flex min-h-dvh flex-col bg-[#FDF8F2] text-[#2A1418]">
      <header className="no-print sticky top-0 z-30 border-b border-[#D4AF37]/35 bg-[#FDF8F2]/95 backdrop-blur">
        <div className="h-1 w-full bg-gradient-to-r from-[#7A1C24] via-[#D4AF37] to-[#7A1C24]" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <a href="#" className="flex min-w-0 items-center gap-2">
            <img
              src="/logo.png"
              alt="biyebari logo"
              className="size-9 shrink-0 rounded-xl border border-[#D4AF37]/70 bg-[#FDF8F2] object-contain p-0.5 shadow-2xs sm:size-11"
            />
            <div className="hidden min-w-0 flex-col sm:flex">
              <span className="truncate font-serif text-xl font-bold leading-none text-[#7A1C24]">
                {t('brand')}
              </span>
              <span className="mt-0.5 truncate text-[11px] font-medium text-[#9A7418]">
                {lang === 'bn' ? 'কিশোরগঞ্জ • মুসলিম ম্যাট্রিমনি' : 'Kishoreganj • Muslim Matrimony'}
              </span>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href={user ? '/my-biodata' : '/login?next=/my-biodata'}
              onClick={handleMyBiodataClick}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/55 bg-white px-3 py-1.5 text-xs font-semibold text-[#7A1C24] transition hover:bg-[#7A1C24]/5 sm:text-sm"
            >
              <UserCheck className="size-3.5 text-[#C59B27] sm:size-4" aria-hidden="true" />
              <span>
                {user
                  ? lang === 'bn'
                    ? 'আমার বায়োডাটা'
                    : 'My Biodata'
                  : authReady
                    ? lang === 'bn'
                      ? 'লগইন'
                      : 'Login'
                    : lang === 'bn'
                      ? 'যাচাই...'
                      : 'Checking...'}
              </span>
            </Link>

            <button
              type="button"
              onClick={toggle}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/45 bg-white px-3 py-1.5 text-xs font-medium text-[#4A262D] transition hover:border-[#7A1C24]/40 hover:bg-[#FDF8F2] sm:text-sm"
              aria-label={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
            >
              <Languages className="size-3.5 text-[#7A1C24] sm:size-4" aria-hidden="true" />
              {t('switchLang')}
            </button>

            <button
              type="button"
              onClick={openAdd}
              disabled={checkingAuthForAdd}
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#7A1C24] px-4 py-2 text-sm font-semibold text-[#FDF8F2] shadow-2xs transition hover:bg-[#5E131A] disabled:opacity-60 sm:flex"
            >
              <Plus className="size-4 text-[#D4AF37]" aria-hidden="true" />
              {t('addBiodata')}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-[#D4AF37]/25 bg-gradient-to-b from-[#F7EFE3] via-[#FDF8F2] to-[#FDF8F2]">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 px-3.5 pt-5 pb-7 sm:gap-7 sm:px-4 sm:pt-8 sm:pb-12">
            <BrandShowcaseCard lang={lang} />

            <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
              <button
                type="button"
                onClick={() => {
                  setServiceSentMsg('')
                  setServiceModal('shop')
                }}
                className="group relative flex flex-col items-center rounded-2xl border border-[#D4AF37]/50 bg-[#FDF8F2] p-3.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[#7A1C24]/50 hover:shadow-md sm:p-5"
              >
                <div className="flex size-9 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#F7EFE3] text-[#7A1C24] sm:size-11">
                  <ShoppingBag className="size-4 text-[#C59B27] sm:size-5" aria-hidden="true" />
                </div>
                <h2 className="mt-2 font-serif text-sm font-bold text-[#7A1C24] sm:text-xl">
                  {lang === 'bn' ? 'বিয়েবাড়ি শপ' : 'Biyebari Shop'}
                </h2>
                <p className="mt-0.5 line-clamp-2 text-[11px] font-medium text-[#5C3A40] sm:text-sm">
                  {lang === 'bn'
                    ? 'বিয়ের সামগ্রী ও সহজ বদল'
                    : 'Wedding essentials & exchange'}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/45 bg-[#F7EFE3] px-2 py-0.5 text-[10px] font-medium text-[#7A1C24] sm:px-3 sm:py-1 sm:text-xs">
                  <MapPin className="size-2.5 text-[#C59B27] sm:size-3" aria-hidden="true" />
                  {lang === 'bn' ? 'কিশোরগঞ্জ' : 'Kishoreganj'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServiceSentMsg('')
                  setServiceModal('services')
                }}
                className="group relative flex flex-col items-center rounded-2xl border border-[#D4AF37]/50 bg-[#FDF8F2] p-3.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[#7A1C24]/50 hover:shadow-md sm:p-5"
              >
                <div className="flex size-9 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#F7EFE3] text-[#7A1C24] sm:size-11">
                  <Building2 className="size-4 text-[#C59B27] sm:size-5" aria-hidden="true" />
                </div>
                <h2 className="mt-2 font-serif text-sm font-bold text-[#7A1C24] sm:text-xl">
                  {lang === 'bn' ? 'বিয়েবাড়ি সার্ভিস' : 'Biyebari Services'}
                </h2>
                <p className="mt-0.5 line-clamp-2 text-[11px] font-medium text-[#5C3A40] sm:text-sm">
                  {lang === 'bn'
                    ? 'কাজি, ক্যাটারিং ও ডেকোরেশন'
                    : 'Kazi, catering & decoration'}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/45 bg-[#F7EFE3] px-2 py-0.5 text-[10px] font-medium text-[#7A1C24] sm:px-3 sm:py-1 sm:text-xs">
                  {lang === 'bn' ? 'বুকিং সেবা' : 'Booking'}
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-white px-3 py-1 text-[11px] font-semibold text-[#5C3A40] sm:text-xs">
                  <ShieldCheck className="size-3.5 text-[#7A1C24]" aria-hidden="true" />
                  {lang === 'bn'
                    ? 'বায়োডাটা দেখা ও যোগ করা ফ্রি • নম্বর গোপন • টিম মধ্যস্থতা'
                    : 'Free to browse & add • Numbers private • Team mediation'}
                </span>
              </div>

              <h1 className="font-serif text-xl font-bold leading-tight text-[#7A1C24] text-balance sm:text-4xl">
                {t('heroTitle')}
              </h1>

              <p className="max-w-2xl text-xs leading-relaxed text-[#5C3A40] text-pretty sm:text-base">
                {t('heroText')}
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <a
                  href="#biodata"
                  className="rounded-xl border border-[#D4AF37]/65 bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#7A1C24] transition hover:bg-[#7A1C24]/5 sm:rounded-full sm:px-6 sm:py-3 sm:text-base"
                >
                  {t('browse')}
                </a>
                <button
                  type="button"
                  onClick={openAdd}
                  disabled={checkingAuthForAdd}
                  className="rounded-xl bg-[#7A1C24] px-3 py-2.5 text-center text-xs font-semibold text-[#FDF8F2] shadow-2xs transition hover:bg-[#5E131A] disabled:opacity-60 sm:rounded-full sm:px-6 sm:py-3 sm:text-base"
                >
                  + {t('addBiodata')}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section
          id="biodata"
          className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-3.5 px-3.5 pt-5 pb-24 sm:gap-5 sm:px-4 sm:pt-8"
        >
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {trackTabs.map((tab) => {
              const active = track === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={async () => {
                    const ok = await ensureLoginOrRedirect('/')
                    if (!ok) return
                    setTrack(tab.key)
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
                    active
                      ? 'border-[#7A1C24] bg-[#7A1C24] text-[#F7E7B4] shadow-2xs'
                      : 'border-[#D4AF37]/40 bg-white text-[#4A262D] hover:border-[#7A1C24]/40 hover:bg-[#FDF8F2]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <FilterBar
            value={filters}
            onChange={setFilters}
            onRequireAuth={() => {
              if (user) return true
              void ensureLoginOrRedirect('/')
              return false
            }}
          />

          <p className="text-xs font-medium text-[#5C3A40] sm:text-sm" aria-live="polite">
            {`${count} ${t('results')}`}
          </p>

          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#D4AF37]/50 bg-white/80 px-6 py-12 text-center text-sm leading-relaxed text-[#5C3A40]">
              {t('empty')}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {filtered.map((item) => (
                <BiodataCard
                  key={item.id}
                  item={item}
                  onOpen={async () => {
                    const ok = await ensureLoginOrRedirect('/')
                    if (!ok) return
                    setSelected(item)
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="no-print border-t border-[#D4AF37]/40 bg-[#7A1C24] text-[#FDF8F2]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:py-8 sm:text-left">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            <img
              src="/logo.png"
              alt="biyebari logo"
              className="size-10 shrink-0 rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] object-contain p-0.5"
            />
            <div>
              <p className="font-serif text-lg text-[#F7E7B4]">
                {t('brand')} · biyebari.live
              </p>
              <p className="text-xs text-[#FDF8F2]/80">
                {lang === 'bn'
                  ? 'কিশোরগঞ্জকেন্দ্রিক মুসলিম পরিবার ও নিকাহ প্ল্যাটফর্ম'
                  : 'Kishoreganj-focused Muslim family & Nikah platform'}
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[#FDF8F2]/90 sm:text-sm">
            {t('footerText')}
          </p>
        </div>
      </footer>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} (${biodataCode(selected.id)})` : ''}
        closeLabel={t('close')}
      >
        {selected && (
          <div className="flex flex-col gap-4">
            <BiodataDetail item={selected} />
            <div className="no-print rounded-2xl border border-[#D4AF37]/50 bg-[#FDF8F2] p-4">
              <p className="text-sm font-semibold text-[#7A1C24]">
                {lang === 'bn'
                  ? 'এই পরিবারের সাথে যোগাযোগ করতে চান?'
                  : 'Interested in connecting with this family?'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#5C3A40]">
                {lang === 'bn'
                  ? 'কারও নম্বর সরাসরি দেওয়া হয় না। অনুরোধ পাঠালে আমাদের টিম ফোনে অভিভাবকের সাথে কথা বলবে; দুই পক্ষ রাজি হলে সমন্বয় চার্জ (৫০০ + ৫০০ = ১,০০০ টাকা) প্রযোজ্য।'
                  : 'Phone numbers are never shared publicly. Our team speaks with the guardian first; coordination fee applies only if both families agree.'}
              </p>
              <button
                type="button"
                onClick={async () => {
                  const ok = await ensureLoginOrRedirect('/')
                  if (!ok) return
                  const target = selected
                  setSelected(null)
                  setRequestSentMsg('')
                  setContactTarget(target)
                }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
              >
                <PhoneCall className="size-4 text-[#D4AF37]" aria-hidden="true" />
                {lang === 'bn'
                  ? 'ফ্রি মধ্যস্থতার অনুরোধ পাঠান'
                  : 'Send Free Mediation Request'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!contactTarget}
        onClose={() => setContactTarget(null)}
        title={
          lang === 'bn'
            ? 'অভিভাবকের সাথে যোগাযোগের অনুরোধ'
            : 'Request Guardian Mediation'
        }
        closeLabel={t('close')}
      >
        {contactTarget && (
          <form onSubmit={handleSendContactRequest} className="flex flex-col gap-3.5">
            <div className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2] p-3 text-xs text-[#4A262D]">
              {lang === 'bn' ? (
                <>
                  বায়োডাটা কোড: <strong>{biodataCode(contactTarget.id)}</strong> • অনুরোধ পাঠানো
                  ফ্রি; দুই পক্ষ রাজি হলে সমন্বয় চার্জ প্রযোজ্য।
                </>
              ) : (
                <>
                  Biodata Code: <strong>{biodataCode(contactTarget.id)}</strong> • Request is free;
                  coordination fee applies only if both families agree.
                </>
              )}
            </div>

            {requestSentMsg ? (
              <div className="rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] p-4 text-sm leading-relaxed font-medium text-[#7A1C24]">
                {requestSentMsg}
              </div>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>{lang === 'bn' ? 'আপনার / অভিভাবকের নাম *' : 'Your / Guardian Name *'}</span>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={
                      lang === 'bn' ? 'যেমন: মো. আব্দুল করিম (পিতা)' : 'e.g., Md. Abdul Karim (Father)'
                    }
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>
                    {lang === 'bn' ? 'আপনার মোবাইল / WhatsApp নম্বর *' : 'Your Mobile / WhatsApp Number *'}
                  </span>
                  <input
                    type="tel"
                    required
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>{lang === 'bn' ? 'সংক্ষিপ্ত বার্তা (ঐচ্ছিক)' : 'Short Note (Optional)'}</span>
                  <textarea
                    rows={3}
                    value={senderNote}
                    onChange={(e) => setSenderNote(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'অভিভাবককে জানানোর মতো সংক্ষিপ্ত তথ্য লিখুন...'
                        : 'Briefly share notes for the guardian...'
                    }
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
                >
                  {lang === 'bn' ? 'অনুরোধ পাঠান' : 'Send Request'}
                </button>
              </>
            )}
          </form>
        )}
      </Modal>

      <Modal
        open={!!serviceModal}
        onClose={() => setServiceModal(null)}
        title={
          serviceModal === 'shop'
            ? lang === 'bn'
              ? 'বিয়েবাড়ি শপ (কিশোরগঞ্জ)'
              : 'Biyebari Shop (Kishoreganj)'
            : lang === 'bn'
              ? 'বিয়েবাড়ি সকল সার্ভিস'
              : 'Biyebari All Services'
        }
        closeLabel={t('close')}
      >
        {serviceModal && (
          <form onSubmit={handleServiceInquiry} className="flex flex-col gap-3.5">
            <p className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2] p-3 text-xs leading-relaxed text-[#4A262D]">
              {serviceModal === 'shop'
                ? lang === 'bn'
                  ? 'বিয়ের সামগ্রী, শালীন পোশাক ও উপহারের জন্য সহজ বদল সুবিধা। বুকিং করতে Google লগইন প্রয়োজন হবে।'
                  : 'Verified wedding items with easy exchange in Kishoreganj. Google login is required to submit.'
                : lang === 'bn'
                  ? 'কাজি, ক্যাটারিং, ডেকোরেশন, বাবুর্চি ও লাইটিং বুকিংয়ের জন্য নিচে তথ্য দিন। বুকিং করতে Google লগইন প্রয়োজন হবে।'
                  : 'For Kazi, catering, decoration, cook, and lighting booking, share details below. Google login is required to submit.'}
            </p>

            {serviceSentMsg ? (
              <div className="rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] p-4 text-sm font-medium text-[#7A1C24]">
                {serviceSentMsg}
              </div>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>{lang === 'bn' ? 'আপনার নাম *' : 'Your Name *'}</span>
                  <input
                    type="text"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>{lang === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *'}</span>
                  <input
                    type="tel"
                    required
                    value={servicePhone}
                    onChange={(e) => setServicePhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>{lang === 'bn' ? 'কী প্রয়োজন?' : 'What do you need?'}</span>
                  <textarea
                    rows={3}
                    value={serviceDetails}
                    onChange={(e) => setServiceDetails(e.target.value)}
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
                >
                  {user
                    ? lang === 'bn'
                      ? 'তথ্য পাঠান'
                      : 'Submit Inquiry'
                    : lang === 'bn'
                      ? 'বুক করতে Google দিয়ে লগইন করুন'
                      : 'Login with Google to Book'}
                </button>
              </>
            )}
          </form>
        )}
      </Modal>
    </div>
  )
}