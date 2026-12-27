'use client'

import { useEffect, useState } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'
import {
  genderLabel,
  maritalLabel,
  maritals,
  type Gender,
  type Marital,
  type Religion,
} from '@/lib/biodata-options'
import { cn } from '@/lib/utils'

export type ProfessionFilter =
  | 'all'
  | 'student'
  | 'govt_job'
  | 'private_job'
  | 'business'
  | 'teacher_alim'
  | 'expat'

export type Filters = {
  gender: Gender | 'all'
  religion: Religion | 'all'
  professionCategory: ProfessionFilter
  marital: Marital | 'all'
  district: string
  ageMin: number
  ageMax: number
  query: string
}

export const defaultFilters: Filters = {
  gender: 'all',
  religion: 'all',
  professionCategory: 'all',
  marital: 'all',
  district: 'all',
  ageMin: 18,
  ageMax: 60,
  query: '',
}

type DistrictOption = {
  id: string
  name_bn: string
  name_en?: string | null
}

const selectClass =
  'w-full rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/70 px-3 py-2.5 text-sm text-[#2A1418] outline-none transition focus:border-[#7A1C24] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/30'

export function FilterBar({
  value,
  onChange,
  onRequireAuth,
}: {
  value: Filters
  onChange: (f: Filters) => void
  onRequireAuth?: () => boolean
}) {
  const { t, l, lang } = useLang()
  const [districts, setDistricts] = useState<DistrictOption[]>([])
  const [loadingDistricts, setLoadingDistricts] = useState(true)

  useEffect(() => {
    let active = true

    async function loadDistricts() {
      setLoadingDistricts(true)
      const { data, error } = await supabase
        .from('districts')
        .select('id, name_bn, name_en')
        .order('sort_order', { ascending: true })
        .order('name_bn', { ascending: true })

      if (!active) return
      if (!error && data) {
        setDistricts(data)
      }
      setLoadingDistricts(false)
    }

    loadDistricts()
    return () => {
      active = false
    }
  }, [])

  const guard = () => {
    if (!onRequireAuth) return true
    return onRequireAuth()
  }

  const set = <K extends keyof Filters>(key: K, v: Filters[K]) => {
    if (!guard()) return
    onChange({ ...value, [key]: v })
  }

  const genderTabs: (Gender | 'all')[] = ['all', 'groom', 'bride']

  const professionOptions: { value: ProfessionFilter; bn: string; en: string }[] = [
    { value: 'student', bn: 'শিক্ষার্থী', en: 'Student' },
    { value: 'govt_job', bn: 'সরকারি চাকরি', en: 'Government Job' },
    { value: 'private_job', bn: 'বেসরকারি চাকরি / কর্পোরেট', en: 'Private Job / Corporate' },
    { value: 'business', bn: 'ব্যবসা / উদ্যোক্তা', en: 'Business / Entrepreneur' },
    { value: 'teacher_alim', bn: 'শিক্ষক / আলেম / ইমাম', en: 'Teacher / Scholar / Imam' },
    { value: 'expat', bn: 'প্রবাসী', en: 'Expat / Abroad' },
  ]

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-[#D4AF37]/45 bg-white/95 p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="radiogroup"
          aria-label={t('lookingFor')}
          className="grid grid-cols-3 gap-1 rounded-full border border-[#D4AF37]/40 bg-[#FDF8F2] p-1 sm:w-80"
        >
          {genderTabs.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={value.gender === g}
              onClick={() => set('gender', g)}
              className={cn(
                'rounded-full px-3 py-2 text-sm font-semibold transition-colors',
                value.gender === g
                  ? 'bg-[#7A1C24] text-[#F7E7B4] shadow-2xs'
                  : 'text-[#4A262D] hover:bg-[#FAF0D7]/60 hover:text-[#7A1C24]',
              )}
            >
              {g === 'all' ? t('all') : l(genderLabel[g])}
            </button>
          ))}
        </div>

        <label className="relative flex-1 sm:max-w-sm">
          <span className="sr-only">{t('search')}</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#9A7418]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={value.query}
            onChange={(e) => set('query', e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'বায়োডাটা কোড (BB-...), পেশা বা শিক্ষা খুঁজুন'
                : 'Search code (BB-...), profession, or education'
            }
            className={cn(selectClass, 'pl-9')}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A262D]">
            {lang === 'bn' ? 'পেশা / ধরন' : 'Profession'}
          </span>
          <select
            value={value.professionCategory}
            onChange={(e) =>
              set('professionCategory', e.target.value as ProfessionFilter)
            }
            className={selectClass}
          >
            <option value="all">{t('all')}</option>
            {professionOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {lang === 'bn' ? opt.bn : opt.en}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A262D]">
            {t('marital')}
          </span>
          <select
            value={value.marital}
            onChange={(e) => set('marital', e.target.value as Filters['marital'])}
            className={selectClass}
          >
            <option value="all">{t('all')}</option>
            {maritals.map((m) => (
              <option key={m} value={m}>
                {l(maritalLabel[m])}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A262D]">
            {t('district')}
          </span>
          <select
            disabled={loadingDistricts}
            value={value.district}
            onChange={(e) => set('district', e.target.value)}
            className={selectClass}
          >
            <option value="all">
              {loadingDistricts
                ? lang === 'bn'
                  ? 'লোড হচ্ছে...'
                  : 'Loading...'
                : t('all')}
            </option>
            {districts.map((d) => (
              <option key={d.id} value={d.name_bn}>
                {lang === 'bn' ? d.name_bn : d.name_en || d.name_bn}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A262D]">
            {t('ageRange')}
          </span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={18}
              max={80}
              value={value.ageMin}
              onChange={(e) => set('ageMin', Number(e.target.value) || 18)}
              aria-label={`${t('ageRange')} ${t('ageMin')}`}
              className={selectClass}
            />
            <span aria-hidden="true" className="text-[#9A7418]">
              –
            </span>
            <input
              type="number"
              min={18}
              max={80}
              value={value.ageMax}
              onChange={(e) => set('ageMax', Number(e.target.value) || 80)}
              aria-label={`${t('ageRange')} ${t('ageMax')}`}
              className={selectClass}
            />
          </div>
        </div>

        <div className="col-span-2 flex items-end lg:col-span-1">
          <button
            type="button"
            onClick={() => {
              if (!guard()) return
              onChange(defaultFilters)
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#FDF8F2] px-3 py-2.5 text-sm font-semibold text-[#7A1C24] transition-colors hover:border-[#7A1C24]/50 hover:bg-[#FAF0D7]"
          >
            <RotateCcw className="size-4 text-[#C59B27]" aria-hidden="true" />
            {t('reset')}
          </button>
        </div>
      </div>
    </div>
  )
}