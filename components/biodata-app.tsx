'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Coins, Languages, PhoneCall, Plus, ShieldCheck, Sparkles, UserCheck } from 'lucide-react'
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

const COIN_STORAGE_KEY = 'biyebari_coins_v1'
// এখানে আপনার বিকাশ / নগদ মার্চেন্ট বা পার্সোনাল নম্বর বসান
const PAYMENT_NUMBER = '01700-000000'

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
    <div className="relative mx-auto w-full max-w-[350px] sm:max-w-sm">
      <div
        aria-hidden="true"
        className="absolute -inset-2.5 rounded-[2rem] bg-gradient-to-br from-[#D4AF37]/25 via-[#7A1C24]/15 to-[#D4AF37]/10 blur-xl"
      />

      <div className="relative flex flex-col items-center overflow-hidden rounded-[1.5rem] border border-[#D4AF37]/55 bg-[#FDF8F2] p-5 text-center shadow-xl sm:rounded-[1.75rem] sm:p-6">
        <div className="flex w-full items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#FDF8F2] p-3">
          <img
            src="/logo.png"
            alt="biyebari logo"
            className="h-40 w-auto max-w-full object-contain sm:h-48"
          />
        </div>

        <div className="mt-4 border-t border-[#D4AF37]/35 pt-3">
          <p className="text-xs font-semibold tracking-wide text-[#7A1C24]">
            {lang === 'bn'
              ? 'পবিত্র নিকাহ • শালীনতা • বরকত'
              : 'Sacred Nikah • Modesty • Barakah'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#5C3A40] sm:text-sm">
            {lang === 'bn'
              ? 'বায়োডাটা যোগ করা ফ্রি—শালীনতা ও পরিবারের সম্মতিতে পবিত্র নিকাহর সুন্দর সূচনা।'
              : 'Adding biodata is free—a modest, family-guided start toward sacred Nikah.'}
          </p>
        </div>
      </div>
    </div>
  )
}

export function BiodataApp({ items }: { items: PublicBiodata[] }) {
  const { t, lang, toggle } = useLang()
  const router = useRouter()
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [track, setTrack] = useState<TrackFilter>('all')
  const [selected, setSelected] = useState<PublicBiodata | null>(null)
  const [checkingAuthForAdd, setCheckingAuthForAdd] = useState(false)

  // Coin system state (only for family connection requests)
  const [coins, setCoins] = useState<number>(0)
  const [coinModalOpen, setCoinModalOpen] = useState(false)
  const [selectedPack, setSelectedPack] = useState<{ coins: number; price: number }>({
    coins: 3,
    price: 250,
  })
  const [trxId, setTrxId] = useState('')
  const [payerPhone, setPayerPhone] = useState('')
  const [coinSuccessMsg, setCoinSuccessMsg] = useState('')

  // Contact request modal state (uses 1 coin)
  const [contactTarget, setContactTarget] = useState<PublicBiodata | null>(null)
  const [senderName, setSenderName] = useState('')
  const [senderPhone, setSenderPhone] = useState('')
  const [senderNote, setSenderNote] = useState('')
  const [requestSentMsg, setRequestSentMsg] = useState('')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COIN_STORAGE_KEY)
      if (saved !== null) {
        const parsed = Number.parseInt(saved, 10)
        if (!Number.isNaN(parsed) && parsed >= 0) setCoins(parsed)
      }
    } catch {
      // Ignore storage access errors
    }
  }, [])

  const updateCoins = (next: number) => {
    const safe = Math.max(0, next)
    setCoins(safe)
    try {
      window.localStorage.setItem(COIN_STORAGE_KEY, String(safe))
    } catch {
      // Ignore storage access errors
    }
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

  const coinDisplay =
    lang === 'bn' ? coins.toLocaleString('bn-BD') : String(coins)

  // বায়োডাটা যোগ করতে কোনো কয়েন লাগে না; লগইন থাকলে সরাসরি /add-biodata তে যাবে
  const openAdd = async () => {
    if (checkingAuthForAdd) return
    setCheckingAuthForAdd(true)

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user) {
        router.push('/add-biodata')
        return
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        router.push('/add-biodata')
        return
      }

      router.push('/my-biodata')
    } catch {
      router.push('/add-biodata')
    } finally {
      setCheckingAuthForAdd(false)
    }
  }

  const handleCoinPurchase = (e: React.FormEvent) => {
    e.preventDefault()
    if (!trxId.trim() || !payerPhone.trim()) return
    updateCoins(coins + selectedPack.coins)
    setCoinSuccessMsg(
      lang === 'bn'
        ? `ধন্যবাদ! আপনার অ্যাকাউন্টে ${selectedPack.coins.toLocaleString('bn-BD')}টি কয়েন যোগ করা হয়েছে।`
        : `Thank you! ${selectedPack.coins} coin(s) have been added to your balance.`,
    )
    setTrxId('')
    setPayerPhone('')
  }

  const handleSendContactRequest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactTarget || coins < 1 || !senderName.trim() || !senderPhone.trim()) return
    updateCoins(coins - 1)
    const code = biodataCode(contactTarget.id)
    setRequestSentMsg(
      lang === 'bn'
        ? `অনুরোধ গৃহীত হয়েছে (১ কয়েন ব্যবহৃত)। আমাদের প্রতিনিধি বায়োডাটা ${code}-এর অভিভাবকের সাথে ফোনে কথা বলে আপনার সাথে যোগাযোগ করিয়ে দেবেন।`
        : `Request received (1 coin used). Our team will call the guardian of biodata ${code} and connect both families.`,
    )
    setSenderName('')
    setSenderPhone('')
    setSenderNote('')
  }

  const trackTabs: { key: TrackFilter; label: string }[] = [
    { key: 'all', label: lang === 'bn' ? 'সব বায়োডাটা' : 'All biodata' },
    { key: 'college_uni', label: lang === 'bn' ? 'কলেজ / ভার্সিটি' : 'College / University' },
    { key: 'madrasa', label: lang === 'bn' ? 'মাদ্রাসা' : 'Madrasa' },
    { key: 'career', label: lang === 'bn' ? 'চাকরি / ব্যবসা / প্রফেশনাল' : 'Job / Business / Pro' },
  ]

  const coinPackages = [
    { coins: 1, price: 100, labelBn: '১ কয়েন (১টি পরিবারের সাথে যোগাযোগ)', labelEn: '1 Coin (1 Family Connection)' },
    { coins: 3, price: 250, labelBn: '৩ কয়েন (জনপ্রিয় প্যাক)', labelEn: '3 Coins (Popular Pack)' },
    { coins: 6, price: 450, labelBn: '৬ কয়েন (ফ্যামিলি প্যাক)', labelEn: '6 Coins (Family Pack)' },
  ]

  return (
    <div className="flex min-h-dvh flex-col bg-[#FDF8F2] text-[#2A1418]">
      {/* Top Royal Maroon & Gold Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#D4AF37]/35 bg-[#FDF8F2]/95 backdrop-blur">
        <div className="h-1 w-full bg-gradient-to-r from-[#7A1C24] via-[#D4AF37] to-[#7A1C24]" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <a href="#" className="flex min-w-0 items-center gap-2.5">
            <img
              src="/logo.png"
              alt="biyebari logo"
              className="size-10 shrink-0 rounded-xl border border-[#D4AF37]/70 bg-[#FDF8F2] object-contain p-0.5 shadow-2xs sm:size-11"
            />
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-serif text-lg font-bold leading-none text-[#7A1C24] sm:text-xl">
                {t('brand')}
              </span>
              <span className="mt-0.5 truncate text-[10px] font-medium text-[#9A7418] sm:text-[11px]">
                {lang === 'bn' ? 'মুসলিম পরিবারকেন্দ্রিক ম্যাট্রিমনি' : 'Muslim Family Matrimony'}
              </span>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* My Biodata Link */}
            <Link
              href="/my-biodata"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/50 bg-white px-3 py-1.5 text-xs font-semibold text-[#7A1C24] transition hover:bg-[#7A1C24]/5 sm:text-sm"
            >
              <UserCheck className="size-3.5 text-[#C59B27] sm:size-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'আমার বায়োডাটা' : 'My Biodata'}</span>
            </Link>

            {/* Coin Balance / Buy Coins Button (For Family Contact Requests Only) */}
            <button
              type="button"
              onClick={() => {
                setCoinSuccessMsg('')
                setCoinModalOpen(true)
              }}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/65 bg-[#FAF0D7] px-3 py-1.5 text-xs font-semibold text-[#7A1C24] transition hover:bg-[#F5E4BC] sm:text-sm"
              title={
                lang === 'bn'
                  ? 'যোগাযোগের অনুরোধের জন্য কয়েন ব্যালেন্স ও রিচার্জ'
                  : 'Coin balance & top-up for family contact requests'
              }
            >
              <Coins className="size-3.5 text-[#C59B27] sm:size-4" aria-hidden="true" />
              <span>
                {lang === 'bn' ? `${coinDisplay} কয়েন` : `${coinDisplay} Coins`}
              </span>
            </button>

            <button
              type="button"
              onClick={toggle}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/45 bg-white px-2.5 py-1.5 text-xs font-medium text-[#4A262D] transition hover:border-[#7A1C24]/40 hover:bg-[#FDF8F2] sm:px-3 sm:text-sm"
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
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#D4AF37]/25 bg-gradient-to-b from-[#F7EFE3] via-[#FDF8F2] to-[#FDF8F2]">
          <div className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-7 px-4 pt-6 pb-8 sm:gap-10 sm:pt-8 sm:pb-10 md:flex-row md:py-14">
            <div className="flex w-full flex-1 flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D4AF37]/55 bg-[#D4AF37]/12 px-3 py-1 text-[11px] font-semibold text-[#7A1C24] sm:px-3.5 sm:text-xs">
                  <Sparkles className="size-3.5 shrink-0 text-[#C59B27]" aria-hidden="true" />
                  {lang === 'bn'
                    ? 'শুধু মুসলিম পাত্র-পাত্রীর জন্য • ছবি ছাড়া শালীন মাধ্যম'
                    : 'Exclusively for Muslims • Modest & Photo-Free'}
                </span>
                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#D4AF37]/35 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#5C3A40] sm:px-3 sm:text-xs">
                  <ShieldCheck className="size-3.5 shrink-0 text-[#7A1C24]" aria-hidden="true" />
                  {lang === 'bn'
                    ? 'বায়োডাটা যোগ ও দেখা ফ্রি • যোগাযোগে ১ কয়েন'
                    : 'Free to add & browse • 1 Coin to connect'}
                </span>
              </div>

              <h1 className="font-serif text-2xl font-bold leading-tight text-[#7A1C24] text-balance sm:text-4xl md:text-5xl">
                {t('heroTitle')}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[#5C3A40] text-pretty sm:text-base">
                {t('heroText')}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3 sm:pt-2">
                <a
                  href="#biodata"
                  className="w-full rounded-full bg-[#7A1C24] px-6 py-3 text-center text-sm font-semibold text-[#FDF8F2] shadow-2xs transition hover:bg-[#5E131A] sm:w-auto sm:text-base"
                >
                  {t('browse')}
                </a>
                <button
                  type="button"
                  onClick={openAdd}
                  disabled={checkingAuthForAdd}
                  className="w-full rounded-full border border-[#D4AF37]/65 bg-white px-6 py-3 text-center text-sm font-semibold text-[#7A1C24] transition hover:bg-[#7A1C24]/5 disabled:opacity-60 sm:w-auto sm:text-base"
                >
                  {t('addBiodata')}
                </button>
              </div>
            </div>

            <div className="w-full flex-1">
              <BrandShowcaseCard lang={lang} />
            </div>
          </div>
        </section>

        {/* Biodata Directory Section */}
        <section
          id="biodata"
          className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-4 px-4 pt-6 pb-28 sm:gap-5 sm:pt-8 sm:pb-24"
        >
          <div className="flex flex-wrap items-center gap-2">
            {trackTabs.map((tab) => {
              const active = track === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTrack(tab.key)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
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

          <FilterBar value={filters} onChange={setFilters} />

          <p className="text-sm font-medium text-[#5C3A40]" aria-live="polite">
            {`${count} ${t('results')}`}
          </p>

          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#D4AF37]/50 bg-white/80 px-6 py-12 text-center leading-relaxed text-[#5C3A40]">
              {t('empty')}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <BiodataCard
                  key={item.id}
                  item={item}
                  onOpen={() => setSelected(item)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Royal Maroon & Gold Footer */}
      <footer className="no-print border-t border-[#D4AF37]/40 bg-[#7A1C24] text-[#FDF8F2]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-7 text-center sm:flex-row sm:items-center sm:justify-between sm:py-8 sm:text-left">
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
                  ? 'কলেজ, মাদ্রাসা বা যেকোনো পেশার মুসলিম পাত্র-পাত্রীর শালীন ঠিকানা'
                  : 'A modest space for Muslim brides and grooms from all backgrounds'}
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[#FDF8F2]/90">
            {t('footerText')}
          </p>
        </div>
      </footer>

      {/* Mobile Floating CTA */}
      <button
        type="button"
        onClick={openAdd}
        disabled={checkingAuthForAdd}
        className="no-print fixed right-4 bottom-4 z-20 flex items-center gap-2 rounded-full border border-[#D4AF37]/70 bg-[#7A1C24] px-4 py-3 text-sm font-semibold text-[#FDF8F2] shadow-xl transition hover:bg-[#5E131A] disabled:opacity-60 sm:hidden"
      >
        <Plus className="size-4 text-[#D4AF37]" aria-hidden="true" />
        {t('addBiodata')}
      </button>

      {/* Biodata Details Modal with Coin-Based Family Connection CTA */}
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
                  ? '১ কয়েন খরচ করে অনুরোধ পাঠালে আমাদের প্রতিনিধি সরাসরি অভিভাবকের কাছে ফোন করে কথা বলে দেবেন।'
                  : 'Spend 1 coin to send a connection request; our team will call the guardian directly to coordinate.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  const target = selected
                  setSelected(null)
                  setRequestSentMsg('')
                  if (coins < 1) {
                    setCoinSuccessMsg('')
                    setCoinModalOpen(true)
                  } else {
                    setContactTarget(target)
                  }
                }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
              >
                <PhoneCall className="size-4 text-[#D4AF37]" aria-hidden="true" />
                {lang === 'bn'
                  ? 'পরিবারের সাথে যোগাযোগের অনুরোধ (১ কয়েন)'
                  : 'Request Family Connection (1 Coin)'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Send Contact Request Modal (Deducts 1 Coin) */}
      <Modal
        open={!!contactTarget}
        onClose={() => setContactTarget(null)}
        title={
          lang === 'bn'
            ? 'অভিভাবকের সাথে যোগাযোগের অনুরোধ'
            : 'Request Guardian Connection'
        }
        closeLabel={t('close')}
      >
        {contactTarget && (
          <form onSubmit={handleSendContactRequest} className="flex flex-col gap-3.5">
            <div className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2] p-3 text-xs text-[#4A262D]">
              {lang === 'bn' ? (
                <>
                  বায়োডাটা কোড: <strong>{biodataCode(contactTarget.id)}</strong> • আপনার বর্তমান ব্যালেন্স:{' '}
                  <strong>{coinDisplay} কয়েন</strong> (এই অনুরোধে ১ কয়েন কাটা হবে)
                </>
              ) : (
                <>
                  Biodata Code: <strong>{biodataCode(contactTarget.id)}</strong> • Current Balance:{' '}
                  <strong>{coinDisplay} Coins</strong> (1 coin will be used)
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
                    placeholder={lang === 'bn' ? 'যেমন: মো. আব্দুল করিম (পিতা)' : 'e.g., Md. Abdul Karim (Father)'}
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                  <span>{lang === 'bn' ? 'আপনার মোবাইল / WhatsApp নম্বর *' : 'Your Mobile / WhatsApp Number *'}</span>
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
                        ? 'পাত্র/পাত্রী সম্পর্কে সংক্ষেপে লিখুন যাতে আমরা অভিভাবককে জানাতে পারি...'
                        : 'Briefly share details so we can inform the guardian...'
                    }
                    className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
                >
                  {lang === 'bn' ? 'অনুরোধ পাঠান (১ কয়েন)' : 'Send Request (1 Coin)'}
                </button>
              </>
            )}
          </form>
        )}
      </Modal>

      {/* Coin Recharge Modal */}
      <Modal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        title={lang === 'bn' ? 'কয়েন রিচার্জ করুন' : 'Top Up Coins'}
        closeLabel={t('close')}
      >
        <form onSubmit={handleCoinPurchase} className="flex flex-col gap-3.5">
          <div className="rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2] p-3 text-xs leading-relaxed text-[#4A262D]">
            {lang === 'bn' ? (
              <>
                বিকাশ / নগদ সেন্ড মানি নম্বর: <strong>{PAYMENT_NUMBER}</strong> • বর্তমান ব্যালেন্স:{' '}
                <strong>{coinDisplay} কয়েন</strong>
              </>
            ) : (
              <>
                bKash / Nagad Send Money: <strong>{PAYMENT_NUMBER}</strong> • Current Balance:{' '}
                <strong>{coinDisplay} Coins</strong>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2">
            {coinPackages.map((pack) => {
              const active = selectedPack.coins === pack.coins
              return (
                <button
                  key={pack.coins}
                  type="button"
                  onClick={() => setSelectedPack({ coins: pack.coins, price: pack.price })}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                    active
                      ? 'border-[#7A1C24] bg-[#7A1C24] font-semibold text-[#F7E7B4]'
                      : 'border-[#D4AF37]/40 bg-white text-[#2A1418] hover:border-[#7A1C24]/40'
                  }`}
                >
                  <span>{lang === 'bn' ? pack.labelBn : pack.labelEn}</span>
                  <span>৳{pack.price}</span>
                </button>
              )
            })}
          </div>

          {coinSuccessMsg ? (
            <div className="rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] p-4 text-sm font-medium text-[#7A1C24]">
              {coinSuccessMsg}
            </div>
          ) : (
            <>
              <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                <span>{lang === 'bn' ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন *' : 'Sender Mobile Number *'}</span>
                <input
                  type="tel"
                  required
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm font-medium text-[#4A262D]">
                <span>{lang === 'bn' ? 'TrxID / রেফারেন্স *' : 'Transaction ID (TrxID) *'}</span>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: 8N7A6B5C' : 'e.g., 8N7A6B5C'}
                  className="rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2 text-sm text-[#2A1418] outline-none focus:border-[#7A1C24]"
                />
              </label>

              <button
                type="submit"
                className="mt-1 rounded-full bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FDF8F2] transition hover:bg-[#5E131A]"
              >
                {lang === 'bn'
                  ? `কয়েন যুক্ত করুন (৳${selectedPack.price})`
                  : `Add Coins (৳${selectedPack.price})`}
              </button>
            </>
          )}
        </form>
      </Modal>
    </div>
  )
}