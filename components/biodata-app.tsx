'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Coins, Languages, PhoneCall, Plus, ShieldCheck, Sparkles, UserCheck } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { biodataCode, type PublicBiodata } from '@/lib/biodata-options'
import {
  FilterBar,
  defaultFilters,
  type Filters,
  type ProfessionFilter,
} from './filter-bar'
import { BiodataCard } from './biodata-card'
import { BiodataDetail } from './biodata-detail'
import { AddBiodataForm } from './add-biodata-form'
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

function ModestUnionSymbolicArtwork() {
  return (
    <div className="relative mx-auto w-full max-w-[340px] sm:max-w-sm">
      <div
        aria-hidden="true"
        className="absolute -inset-2.5 rounded-[2rem] bg-gradient-to-br from-amber-500/20 via-[#154c48]/10 to-emerald-900/10 blur-xl"
      />

      <div className="relative overflow-hidden rounded-[1.5rem] border border-amber-500/35 bg-gradient-to-b from-[#0f3d3a] via-[#154c48] to-[#0c2f2d] p-4 text-[#faf7f0] shadow-xl sm:rounded-[1.75rem] sm:p-6">
        <svg
          viewBox="0 0 320 205"
          className="h-auto w-full text-amber-300/90"
          role="img"
          aria-label="ইসলামিক খিলান ও জ্যামিতিক নকশা"
        >
          <defs>
            <linearGradient id="goldUnionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#eab308" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.94" />
            </linearGradient>
          </defs>

          {/* Outer Frame & Mihrab Arch */}
          <rect
            x="10"
            y="10"
            width="300"
            height="185"
            rx="18"
            fill="none"
            stroke="url(#goldUnionGrad)"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          <path
            d="M58 182 L58 102 C58 56 102 28 160 17 C218 28 262 56 262 102 L262 182"
            fill="rgba(255,255,255,0.03)"
            stroke="url(#goldUnionGrad)"
            strokeWidth="1.5"
          />
          <path
            d="M78 182 L78 107 C78 68 114 45 160 34 C206 45 242 68 242 107 L242 182"
            fill="none"
            stroke="url(#goldUnionGrad)"
            strokeWidth="0.9"
            strokeDasharray="4 4"
            strokeOpacity="0.65"
          />

          {/* Centered Islamic Star & Ring Motif */}
          <g transform="translate(160, 112)">
            <rect
              x="-28"
              y="-28"
              width="56"
              height="56"
              fill="rgba(253, 224, 71, 0.06)"
              stroke="url(#goldUnionGrad)"
              strokeWidth="1.2"
            />
            <rect
              x="-28"
              y="-28"
              width="56"
              height="56"
              transform="rotate(45)"
              fill="rgba(253, 224, 71, 0.06)"
              stroke="url(#goldUnionGrad)"
              strokeWidth="1.2"
            />
            <circle
              cx="0"
              cy="0"
              r="14"
              fill="#0f3d3a"
              stroke="url(#goldUnionGrad)"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="0" r="4.5" fill="#fde68a" />
          </g>

          {/* Corner Accents */}
          <path
            d="M24 36 L36 24 M284 24 L296 36 M24 169 L36 181 M284 181 L296 169"
            stroke="url(#goldUnionGrad)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>

        <div className="mt-2.5 border-t border-amber-300/20 pt-3.5 text-center">
          <p className="text-xs font-semibold tracking-wide text-amber-300">
            পবিত্র নিকাহ • শালীনতা • বরকত
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/90 sm:text-sm">
            শালীনতা ও পরিবারের সম্মতিতে পবিত্র নিকাহর সুন্দর সূচনা—শুধু মুসলিম ভাই-বোনদের জন্য।
          </p>
        </div>
      </div>
    </div>
  )
}

export function BiodataApp({ items }: { items: PublicBiodata[] }) {
  const { t, lang, toggle } = useLang()
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [track, setTrack] = useState<TrackFilter>('all')
  const [selected, setSelected] = useState<PublicBiodata | null>(null)
  const [adding, setAdding] = useState(false)
  const [formKey, setFormKey] = useState(0)

  // Coin system state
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

  const openAdd = () => {
    setFormKey((k) => k + 1)
    setAdding(true)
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
    <div className="flex min-h-dvh flex-col bg-[#faf8f3] text-stone-800">
      {/* Top Islamic-Themed Header */}
      <header className="no-print sticky top-0 z-30 border-b border-amber-900/15 bg-[#faf8f3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <a href="#" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-[#124541] font-serif text-base font-semibold text-amber-200 shadow-2xs sm:size-10 sm:text-lg"
            >
              {lang === 'bn' ? 'ব' : 'B'}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-serif text-lg font-semibold leading-none text-[#124541] sm:text-xl">
                {t('brand')}
              </span>
              <span className="mt-0.5 truncate text-[10px] font-medium text-amber-800/80 sm:text-[11px]">
                {lang === 'bn' ? 'মুসলিম পরিবারকেন্দ্রিক ম্যাট্রিমনি' : 'Muslim Family Matrimony'}
              </span>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* My Biodata Link */}
            <Link
              href="/my-biodata"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#124541]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#124541] transition hover:bg-emerald-50/60 sm:text-sm"
            >
              <UserCheck className="size-3.5 text-[#124541] sm:size-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'আমার বায়োডাটা' : 'My Biodata'}</span>
            </Link>

            {/* Coin Balance / Buy Coins Button */}
            <button
              type="button"
              onClick={() => {
                setCoinSuccessMsg('')
                setCoinModalOpen(true)
              }}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/45 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-[#124541] transition hover:bg-amber-100/80 sm:text-sm"
              title={lang === 'bn' ? 'কয়েন ব্যালেন্স ও রিচার্জ' : 'Coin balance & top-up'}
            >
              <Coins className="size-3.5 text-amber-600 sm:size-4" aria-hidden="true" />
              <span>
                {lang === 'bn' ? `${coinDisplay} কয়েন` : `${coinDisplay} Coins`}
              </span>
            </button>

            <button
              type="button"
              onClick={toggle}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:border-[#124541]/40 hover:bg-emerald-50/50 sm:px-3 sm:text-sm"
              aria-label={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
            >
              <Languages className="size-3.5 text-[#124541] sm:size-4" aria-hidden="true" />
              {t('switchLang')}
            </button>

            <button
              type="button"
              onClick={openAdd}
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#124541] px-4 py-2 text-sm font-semibold text-[#faf7f0] shadow-2xs transition hover:bg-[#0d3532] sm:flex"
            >
              <Plus className="size-4 text-amber-300" aria-hidden="true" />
              {t('addBiodata')}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-amber-900/10 bg-gradient-to-b from-[#f3efe4] via-[#faf8f3] to-[#faf8f3]">
          <div className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-7 px-4 pt-6 pb-8 sm:gap-10 sm:pt-8 sm:pb-10 md:flex-row md:py-14">
            <div className="flex w-full flex-1 flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-[#124541] sm:px-3.5 sm:text-xs">
                  <Sparkles className="size-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                  {lang === 'bn'
                    ? 'শুধু মুসলিম পাত্র-পাত্রীর জন্য • ছবি ছাড়া শালীন মাধ্যম'
                    : 'Exclusively for Muslims • Modest & Photo-Free'}
                </span>
                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-emerald-900/15 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-stone-700 sm:px-3 sm:text-xs">
                  <ShieldCheck className="size-3.5 shrink-0 text-[#124541]" aria-hidden="true" />
                  {lang === 'bn'
                    ? 'বায়োডাটা দেখা ফ্রি • যোগাযোগে ১ কয়েন'
                    : 'Free to browse • 1 Coin to connect'}
                </span>
              </div>

              <h1 className="font-serif text-2xl font-semibold leading-tight text-[#103b38] text-balance sm:text-4xl md:text-5xl">
                {t('heroTitle')}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-stone-600 text-pretty sm:text-base">
                {t('heroText')}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3 sm:pt-2">
                <a
                  href="#biodata"
                  className="w-full rounded-full bg-[#124541] px-6 py-3 text-center text-sm font-semibold text-[#faf7f0] shadow-2xs transition hover:bg-[#0d3532] sm:w-auto sm:text-base"
                >
                  {t('browse')}
                </a>
                <button
                  type="button"
                  onClick={openAdd}
                  className="w-full rounded-full border border-[#124541]/35 bg-white px-6 py-3 text-center text-sm font-semibold text-[#124541] transition hover:bg-emerald-50/60 sm:w-auto sm:text-base"
                >
                  {t('addBiodata')}
                </button>
              </div>
            </div>

            <div className="w-full flex-1">
              <ModestUnionSymbolicArtwork />
            </div>
          </div>
        </section>

        {/* Biodata Directory Section */}
        <section
          id="biodata"
          className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-4 px-4 pt-6 pb-28 sm:gap-5 sm:pt-8 sm:pb-24"
        >
          {/* Background Quick Filter Pills */}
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
                      ? 'border-[#124541] bg-[#124541] text-amber-100 shadow-2xs'
                      : 'border-stone-300/90 bg-white text-stone-700 hover:border-[#124541]/40 hover:bg-emerald-50/40'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <FilterBar value={filters} onChange={setFilters} />

          <p
            className="text-sm font-medium text-stone-600"
            aria-live="polite"
          >
            {`${count} ${t('results')}`}
          </p>

          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-amber-900/25 bg-white/70 px-6 py-12 text-center leading-relaxed text-stone-600">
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

      {/* Islamic-Themed Footer */}
      <footer className="no-print border-t border-amber-400/25 bg-[#103b38] text-[#faf7f0]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-7 text-center sm:flex-row sm:items-center sm:justify-between sm:py-8 sm:text-left">
          <div>
            <p className="font-serif text-lg text-amber-200">
              {t('brand')} · biyebari.live
            </p>
            <p className="text-xs text-emerald-100/75">
              {lang === 'bn'
                ? 'কলেজ, মাদ্রাসা বা যেকোনো পেশার মুসলিম পাত্র-পাত্রীর শালীন ঠিকানা'
                : 'A modest space for Muslim brides and grooms from all backgrounds'}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-emerald-50/90">
            {t('footerText')}
          </p>
        </div>
      </footer>

      {/* Mobile Floating CTA */}
      <button
        type="button"
        onClick={openAdd}
        className="no-print fixed right-4 bottom-4 z-20 flex items-center gap-2 rounded-full border border-amber-300/40 bg-[#124541] px-4 py-3 text-sm font-semibold text-[#faf7f0] shadow-xl transition hover:bg-[#0d3532] sm:hidden"
      >
        <Plus className="size-4 text-amber-300" aria-hidden="true" />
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
            <div className="no-print rounded-2xl border border-amber-500/35 bg-amber-50/70 p-4">
              <p className="text-sm font-semibold text-[#124541]">
                {lang === 'bn'
                  ? 'এই পরিবারের সাথে যোগাযোগ করতে চান?'
                  : 'Interested in connecting with this family?'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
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
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#124541] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] transition hover:bg-[#0d3532]"
              >
                <PhoneCall className="size-4 text-amber-300" aria-hidden="true" />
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
            <div className="rounded-xl border border-emerald-900/15 bg-emerald-50/60 p-3 text-xs text-stone-700">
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
              <div className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-950">
                {requestSentMsg}
              </div>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                  <span>{lang === 'bn' ? 'আপনার / অভিভাবকের নাম *' : 'Your / Guardian Name *'}</span>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={lang === 'bn' ? 'যেমন: মো. আব্দুল করিম (পিতা)' : 'e.g., Md. Abdul Karim (Father)'}
                    className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#124541]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                  <span>{lang === 'bn' ? 'আপনার মোবাইল / WhatsApp নম্বর *' : 'Your Mobile / WhatsApp Number *'}</span>
                  <input
                    type="tel"
                    required
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#124541]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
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
                    className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#124541]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 rounded-full bg-[#124541] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] transition hover:bg-[#0d3532]"
                >
                  {lang === 'bn'
                    ? '১ কয়েন দিয়ে অনুরোধ পাঠান'
                    : 'Submit Request (Use 1 Coin)'}
                </button>
              </>
            )}
          </form>
        )}
      </Modal>

      {/* Buy / Top-up Coins Modal */}
      <Modal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        title={lang === 'bn' ? 'কয়েন কিনুন ও ব্যালেন্স দেখুন' : 'Buy Coins & Balance'}
        closeLabel={t('close')}
      >
        <form onSubmit={handleCoinPurchase} className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-xl border border-amber-500/35 bg-amber-50/70 px-4 py-3">
            <span className="text-sm font-medium text-stone-700">
              {lang === 'bn' ? 'বর্তমান কয়েন ব্যালেন্স:' : 'Current Coin Balance:'}
            </span>
            <span className="text-base font-bold text-[#124541]">
              {lang === 'bn' ? `${coinDisplay} কয়েন` : `${coinDisplay} Coins`}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-stone-600">
            {lang === 'bn'
              ? 'সব বায়োডাটা দেখা সম্পূর্ণ ফ্রি। কোনো পরিবারের সাথে যোগাযোগ করতে চাইলে ১ কয়েন খরচ করে অনুরোধ পাঠালে আমরা সরাসরি অভিভাবকের সাথে ফোনে যোগাযোগ করিয়ে দেব।'
              : 'Browsing all biodata is completely free. Spend 1 coin to send a request, and our team will call the family guardian directly to connect you.'}
          </p>

          <div className="flex flex-col gap-2">
            {coinPackages.map((pkg) => {
              const active = selectedPack.coins === pkg.coins
              return (
                <button
                  key={pkg.coins}
                  type="button"
                  onClick={() => setSelectedPack({ coins: pkg.coins, price: pkg.price })}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                    active
                      ? 'border-[#124541] bg-[#124541] text-[#faf7f0]'
                      : 'border-stone-300 bg-white text-stone-800 hover:border-[#124541]/40'
                  }`}
                >
                  <span className="font-medium">
                    {lang === 'bn' ? pkg.labelBn : pkg.labelEn}
                  </span>
                  <span className={`font-bold ${active ? 'text-amber-300' : 'text-[#124541]'}`}>
                    {lang === 'bn' ? `৳${pkg.price.toLocaleString('bn-BD')}` : `৳${pkg.price}`}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs leading-relaxed text-stone-700">
            {lang === 'bn' ? (
              <>
                <strong>বিকাশ / নগদ (Send Money):</strong> {PAYMENT_NUMBER} নম্বরে{' '}
                <strong>৳{selectedPack.price.toLocaleString('bn-BD')}</strong> পাঠিয়ে নিচে আপনার নম্বর ও
                Transaction ID দিন।
              </>
            ) : (
              <>
                <strong>bKash / Nagad (Send Money):</strong> Send{' '}
                <strong>৳{selectedPack.price}</strong> to {PAYMENT_NUMBER} and enter your number &
                Transaction ID below.
              </>
            )}
          </div>

          {coinSuccessMsg && (
            <p className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-3 text-xs font-medium text-emerald-950">
              {coinSuccessMsg}
            </p>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="tel"
              required
              value={payerPhone}
              onChange={(e) => setPayerPhone(e.target.value)}
              placeholder={lang === 'bn' ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন' : 'Sender Mobile Number'}
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#124541]"
            />
            <input
              type="text"
              required
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder={lang === 'bn' ? 'Transaction ID (TrxID)' : 'Transaction ID (TrxID)'}
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#124541]"
            />
          </div>

          <button
            type="submit"
            className="rounded-full bg-[#124541] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] transition hover:bg-[#0d3532]"
          >
            {lang === 'bn' ? 'কয়েন যোগ করুন' : 'Confirm & Add Coins'}
          </button>
        </form>
      </Modal>

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title={t('formTitle')}
        closeLabel={t('close')}
      >
        <AddBiodataForm key={formKey} onDone={() => setAdding(false)} />
      </Modal>
    </div>
  )
}