'use client'

import { BookOpen, Briefcase, MapPin } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import {
  biodataCode,
  genderLabel,
  maritalLabel,
  religionLabel,
  type PublicBiodata,
} from '@/lib/biodata-options'
import { cn } from '@/lib/utils'

export function BiodataCard({
  item,
  onOpen,
}: {
  item: PublicBiodata
  onOpen: () => void
}) {
  const { t, l, lang } = useLang()
  const isGroom = item.gender === 'groom'
  const initial = item.name.replace(/^(মোঃ|মো\.|Md\.?)\s*/i, '').charAt(0)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#7A1C24]/50 hover:shadow-lg">
      <div
        className={cn(
          'flex items-center justify-between gap-3 px-5 py-4',
          isGroom
            ? 'bg-[#7A1C24] text-[#FDF8F2]'
            : 'bg-gradient-to-r from-[#69141C] to-[#7A1C24] text-[#FDF8F2]',
        )}
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-13 shrink-0 items-center justify-center rounded-full border-2 border-[#D4AF37]/75 bg-[#FDF8F2]/12 font-serif text-2xl font-semibold text-[#F7E7B4]"
          >
            {initial}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs font-semibold tracking-wider text-[#F3D37A]">
              {l(genderLabel[item.gender])} · {biodataCode(item.id)}
            </span>
            <h3 className="truncate font-serif text-lg leading-snug text-[#FDF8F2]">
              {item.name}
            </h3>
            <span className="text-sm text-[#FDF8F2]/90">
              {lang === 'bn'
                ? `${item.age.toLocaleString('bn-BD')} ${t('years')}`
                : `${item.age} ${t('years')}`}
              {item.height ? ` · ${item.height}` : ''}
            </span>
          </div>
        </div>

        <img
          src="/logo.png"
          alt="biyebari"
          className="size-9 shrink-0 rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] object-contain p-1 shadow-2xs"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 py-4 text-[#2A1418]">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[#D4AF37]/45 bg-[#FAF0D7] px-3 py-1 text-xs font-semibold text-[#7A1C24]">
            {l(religionLabel[item.religion])}
          </span>
          <span className="rounded-full border border-[#D4AF37]/35 bg-[#FDF8F2] px-3 py-1 text-xs font-medium text-[#5C3A40]">
            {l(maritalLabel[item.marital])}
          </span>
        </div>

        <ul className="flex flex-col gap-2 text-sm leading-relaxed text-[#4A262D]">
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-[#7A1C24]" aria-hidden="true" />
            <span>{item.district}</span>
          </li>
          {item.education && (
            <li className="flex items-start gap-2">
              <BookOpen className="mt-0.5 size-4 shrink-0 text-[#7A1C24]" aria-hidden="true" />
              <span className="line-clamp-1">{item.education}</span>
            </li>
          )}
          {item.profession && (
            <li className="flex items-start gap-2">
              <Briefcase className="mt-0.5 size-4 shrink-0 text-[#7A1C24]" aria-hidden="true" />
              <span className="line-clamp-1">{item.profession}</span>
            </li>
          )}
        </ul>

        <button
          type="button"
          onClick={onOpen}
          className="mt-auto rounded-full border border-[#7A1C24] bg-[#FDF8F2] px-4 py-2 text-sm font-semibold text-[#7A1C24] transition-colors hover:bg-[#7A1C24] hover:text-[#F7E7B4]"
        >
          {t('viewDetails')}
        </button>
      </div>
    </article>
  )
}