'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { Languages, Plus } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import type { PublicBiodata } from '@/lib/biodata-options'
import { FilterBar, defaultFilters, type Filters } from './filter-bar'
import { BiodataCard } from './biodata-card'
import { BiodataDetail } from './biodata-detail'
import { AddBiodataForm } from './add-biodata-form'
import { Modal } from './modal'

export function BiodataApp({ items }: { items: PublicBiodata[] }) {
  const { t, lang, toggle } = useLang()
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [selected, setSelected] = useState<PublicBiodata | null>(null)
  const [adding, setAdding] = useState(false)
  const [formKey, setFormKey] = useState(0)

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    return items.filter(
      (i) =>
        (filters.gender === 'all' || i.gender === filters.gender) &&
        (filters.religion === 'all' || i.religion === filters.religion) &&
        (filters.marital === 'all' || i.marital === filters.marital) &&
        (filters.district === 'all' || i.district === filters.district) &&
        i.age >= filters.ageMin &&
        i.age <= filters.ageMax &&
        (!q || [i.name, i.profession, i.education].some((v) => v.toLowerCase().includes(q))),
    )
  }, [items, filters])

  const count = lang === 'bn' ? filtered.length.toLocaleString('bn-BD') : String(filtered.length)

  const openAdd = () => {
    setFormKey((k) => k + 1)
    setAdding(true)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#" className="flex items-center gap-2">
            <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-primary font-serif text-lg text-primary-foreground">
              {lang === 'bn' ? 'বি' : 'B'}
            </span>
            <span className="font-serif text-xl text-primary">{t('brand')}</span>
          </a>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-medium hover:bg-secondary"
              aria-label={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
            >
              <Languages className="size-4" aria-hidden="true" />
              {t('switchLang')}
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="hidden items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 sm:flex"
            >
              <Plus className="size-4" aria-hidden="true" />
              {t('addBiodata')}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-8 px-4 pb-8 pt-8 md:flex-row md:pt-12">
          <div className="flex flex-1 flex-col gap-4">
            <span className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{t('heroEyebrow')}</span>
            <h1 className="font-serif text-3xl leading-tight text-primary text-balance md:text-5xl">{t('heroTitle')}</h1>
            <p className="max-w-xl leading-relaxed text-muted-foreground text-pretty">{t('heroText')}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="#biodata" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90">
                {t('browse')}
              </a>
              <button type="button" onClick={openAdd} className="rounded-full border border-primary px-6 py-3 font-semibold text-primary hover:bg-secondary">
                {t('addBiodata')}
              </button>
            </div>
          </div>
          <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-full border-4 border-accent md:max-w-sm">
            <Image src="/images/hero-biye-bari.png" alt={t('heroImageAlt')} fill priority sizes="(min-width: 768px) 384px, 320px" className="object-cover" />
          </div>
        </section>

        <section id="biodata" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-5 px-4 pb-24">
          <FilterBar value={filters} onChange={setFilters} />

          <p className="text-sm font-medium text-muted-foreground" aria-live="polite">
            {`${count} ${t('results')}`}
          </p>

          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center leading-relaxed text-muted-foreground">{t('empty')}</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <BiodataCard key={item.id} item={item} onOpen={() => setSelected(item)} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="no-print border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="font-serif text-lg">{t('brand')} · biyebari.live</p>
          <p className="text-sm leading-relaxed opacity-90">{t('footerText')}</p>
        </div>
      </footer>

      <button
        type="button"
        onClick={openAdd}
        className="no-print fixed bottom-5 right-5 z-20 flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-xl sm:hidden"
      >
        <Plus className="size-5" aria-hidden="true" />
        {t('addBiodata')}
      </button>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} closeLabel={t('close')}>
        {selected && <BiodataDetail item={selected} />}
      </Modal>

      <Modal open={adding} onClose={() => setAdding(false)} title={t('formTitle')} closeLabel={t('close')}>
        <AddBiodataForm key={formKey} onDone={() => setAdding(false)} />
      </Modal>
    </div>
  )
}
