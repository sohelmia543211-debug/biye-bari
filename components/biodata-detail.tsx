'use client'

import { Mail, Printer } from 'lucide-react'
import { useLang, type DictKey } from '@/lib/i18n'
import { biodataCode, genderLabel, maritalLabel, religionLabel, type PublicBiodata } from '@/lib/biodata-options'

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="flex flex-col gap-0.5 border-b border-dashed border-border py-2 sm:flex-row sm:gap-4">
      <dt className="text-sm font-semibold text-muted-foreground sm:w-40 sm:shrink-0">{label}</dt>
      <dd className="leading-relaxed">{value}</dd>
    </div>
  )
}

export function BiodataDetail({ item }: { item: PublicBiodata }) {
  const { t, l, lang } = useLang()
  const code = biodataCode(item.id)

  const sections: { title: DictKey; rows: [DictKey, string][] }[] = [
    {
      title: 'sectionBasic',
      rows: [
        ['age', lang === 'bn' ? `${item.age.toLocaleString('bn-BD')} ${t('years')}` : `${item.age} ${t('years')}`],
        ['religion', l(religionLabel[item.religion])],
        ['marital', l(maritalLabel[item.marital])],
        ['district', item.district],
        ['height', item.height],
        ['complexion', item.complexion],
      ],
    },
    {
      title: 'sectionCareer',
      rows: [
        ['education', item.education],
        ['profession', item.profession],
        ['income', item.income],
      ],
    },
    {
      title: 'sectionFamily',
      rows: [
        ['father', item.father],
        ['mother', item.mother],
        ['siblings', item.siblings],
      ],
    },
    {
      title: 'sectionMore',
      rows: [
        ['about', item.about],
        ['expectation', item.expectation],
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">
          {l(genderLabel[item.gender])} · {code}
        </span>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm font-medium hover:bg-secondary"
        >
          <Printer className="size-4" aria-hidden="true" />
          {t('print')}
        </button>
      </div>

      {sections.map((section) =>
        section.rows.some(([, v]) => v) ? (
          <section key={section.title} className="flex flex-col">
            <h3 className="mb-1 font-serif text-lg text-primary">{t(section.title)}</h3>
            <dl>
              {section.rows.map(([key, value]) => (
                <Row key={key} label={t(key)} value={value} />
              ))}
            </dl>
          </section>
        ) : null,
      )}

      <div className="no-print flex flex-col gap-2 rounded-2xl bg-secondary p-4 text-secondary-foreground">
        <p className="font-serif text-lg">{t('contactTitle')}</p>
        <p className="text-sm leading-relaxed">{t('contactText')}</p>
        <a
          href={`mailto:contact@biyebari.live?subject=${encodeURIComponent(`Biodata ${code}`)}`}
          className="flex w-fit items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <Mail className="size-4" aria-hidden="true" />
          contact@biyebari.live
        </a>
      </div>
    </div>
  )
}
