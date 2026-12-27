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
      {/* Header */}
      <div
        className={cn(
          'flex items-start justify-between gap-2 px-3 py-3 sm:items-center sm:gap-3 sm:px-5 sm:py-4',
          isGroom
            ? 'bg-[#7A1C24] text-[#FDF8F2]'
            : 'bg-gradient-to-r from-[#69141C] to-[#7A1C24] text-[#FDF8F2]',
        )}
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/75 bg-[#FDF8F2]/12 font-serif text-base font-semibold text-[#F7E7B4] sm:size-13 sm:border-2 sm:text-2xl"
          >
            {initial}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[10px] font-semibold tracking-wide text-[#F3D37A] sm:text-xs sm:tracking-wider">
              {l(genderLabel[item.gender])} · {biodataCode(item.id)}
            </span>
            <h3 className="truncate font-serif text-sm leading-snug font-semibold text-[#FDF8F2] sm:text-lg">
              {item.name}
            </h3>
            <span className="truncate text-[11px] text-[#FDF8F2]/90 sm:text-sm">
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
          className="hidden size-9 shrink-0 rounded-xl border border-[#D4AF37]/60 bg-[#FDF8F2] object-contain p-1 shadow-2xs sm:block"
        />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2.5 px-3 py-3 text-[#2A1418] sm:gap-3 sm:px-5 sm:py-4">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <span className="max-w-full truncate rounded-full border border-[#D4AF37]/45 bg-[#FAF0D7] px-2 py-0.5 text-[10px] font-semibold text-[#7A1C24] sm:px-3 sm:py-1 sm:text-xs">
            {l(religionLabel[item.religion])}
          </span>
          <span className="max-w-full truncate rounded-full border border-[#D4AF37]/35 bg-[#FDF8F2] px-2 py-0.5 text-[10px] font-medium text-[#5C3A40] sm:px-3 sm:py-1 sm:text-xs">
            {l(maritalLabel[item.marital])}
          </span>
        </div>

        <ul className="flex flex-col gap-1.5 text-xs leading-snug text-[#4A262D] sm:gap-2 sm:text-sm sm:leading-relaxed">
          <li className="flex items-start gap-1.5 sm:gap-2">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#7A1C24] sm:size-4" aria-hidden="true" />
            <span className="line-clamp-1">{item.district}</span>
          </li>
          {item.education && (
            <li className="flex items-start gap-1.5 sm:gap-2">
              <BookOpen className="mt-0.5 size-3.5 shrink-0 text-[#7A1C24] sm:size-4" aria-hidden="true" />
              <span className="line-clamp-1">{item.education}</span>
            </li>
          )}
          {item.profession && (
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Briefcase className="mt-0.5 size-3.5 shrink-0 text-[#7A1C24] sm:size-4" aria-hidden="true" />
              <span className="line-clamp-1">{item.profession}</span>
            </li>
          )}
        </ul>

        <button
          type="button"
          onClick={onOpen}
          className="mt-auto rounded-full border border-[#7A1C24] bg-[#FDF8F2] px-3 py-1.5 text-xs font-semibold text-[#7A1C24] transition-colors hover:bg-[#7A1C24] hover:text-[#F7E7B4] sm:px-4 sm:py-2 sm:text-sm"
        >
          {t('viewDetails')}
        </button>
      </div>
    </article>
  )
}