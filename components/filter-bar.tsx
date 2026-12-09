'use client'

import { RotateCcw, Search } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import {
  districts,
  genderLabel,
  maritalLabel,
  maritals,
  religionLabel,
  religions,
  type Gender,
  type Marital,
  type Religion,
} from '@/lib/biodata-options'
import { cn } from '@/lib/utils'

export type Filters = {
  gender: Gender | 'all'
  religion: Religion | 'all'
  marital: Marital | 'all'
  district: string
  ageMin: number
  ageMax: number
  query: string
}

export const defaultFilters: Filters = {
  gender: 'all',
  religion: 'all',
  marital: 'all',
  district: 'all',
  ageMin: 18,
  ageMax: 60,
  query: '',
}

const selectClass =
  'w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30'

export function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const { t, l } = useLang()
  const set = <K extends keyof Filters>(key: K, v: Filters[K]) => onChange({ ...value, [key]: v })

  const genderTabs: (Gender | 'all')[] = ['all', 'groom', 'bride']

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="radiogroup" aria-label={t('lookingFor')} className="grid grid-cols-3 gap-1 rounded-full bg-muted p-1 sm:w-80">
          {genderTabs.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={value.gender === g}
              onClick={() => set('gender', g)}
              className={cn(
                'rounded-full px-3 py-2 text-sm font-semibold transition-colors',
                value.gender === g ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {g === 'all' ? t('all') : l(genderLabel[g])}
            </button>
          ))}
        </div>

        <label className="relative flex-1 sm:max-w-sm">
          <span className="sr-only">{t('search')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={value.query}
            onChange={(e) => set('query', e.target.value)}
            placeholder={t('search')}
            className={cn(selectClass, 'pl-9')}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted-foreground">{t('religion')}</span>
          <select value={value.religion} onChange={(e) => set('religion', e.target.value as Filters['religion'])} className={selectClass}>
            <option value="all">{t('all')}</option>
            {religions.map((r) => (
              <option key={r} value={r}>{l(religionLabel[r])}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted-foreground">{t('marital')}</span>
          <select value={value.marital} onChange={(e) => set('marital', e.target.value as Filters['marital'])} className={selectClass}>
            <option value="all">{t('all')}</option>
            {maritals.map((m) => (
              <option key={m} value={m}>{l(maritalLabel[m])}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted-foreground">{t('district')}</span>
          <select value={value.district} onChange={(e) => set('district', e.target.value)} className={selectClass}>
            <option value="all">{t('all')}</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted-foreground">{t('ageRange')}</span>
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
            <span aria-hidden="true">–</span>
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
            onClick={() => onChange(defaultFilters)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('reset')}
          </button>
        </div>
      </div>
    </div>
  )
}
