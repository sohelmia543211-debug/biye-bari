'use client'

import { BookOpen, Briefcase, MapPin } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { biodataCode, genderLabel, maritalLabel, religionLabel, type PublicBiodata } from '@/lib/biodata-options'
import { cn } from '@/lib/utils'

export function BiodataCard({ item, onOpen }: { item: PublicBiodata; onOpen: () => void }) {
  const { t, l, lang } = useLang()
  const isGroom = item.gender === 'groom'
  const initial = item.name.replace(/^(মোঃ|মো\.|Md\.?)\s*/i, '').charAt(0)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg">
      <div className={cn('flex items-center gap-4 px-5 py-4', isGroom ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground')}>
        <span
          aria-hidden="true"
          className={cn(
            'flex size-14 shrink-0 items-center justify-center rounded-full border-2 font-serif text-2xl',
            isGroom ? 'border-primary-foreground/40 bg-primary-foreground/10' : 'border-accent-foreground/30 bg-card/40',
          )}
        >
          {initial}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
            {l(genderLabel[item.gender])} · {biodataCode(item.id)}
          </span>
          <h3 className="truncate font-serif text-lg leading-snug">{item.name}</h3>
          <span className="text-sm opacity-90">
            {lang === 'bn' ? `${item.age.toLocaleString('bn-BD')} ${t('years')}` : `${item.age} ${t('years')}`}
            {item.height ? ` · ${item.height}` : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {l(religionLabel[item.religion])}
          </span>
          <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
            {l(maritalLabel[item.marital])}
          </span>
        </div>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed">
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{item.district}</span>
          </li>
          {item.education && (
            <li className="flex items-start gap-2">
              <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="line-clamp-1">{item.education}</span>
            </li>
          )}
          {item.profession && (
            <li className="flex items-start gap-2">
              <Briefcase className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="line-clamp-1">{item.profession}</span>
            </li>
          )}
        </ul>
        <button
          type="button"
          onClick={onOpen}
          className="mt-auto rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          {t('viewDetails')}
        </button>
      </div>
    </article>
  )
}
