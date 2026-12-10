'use client'

import { useActionState, useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { addBiodata, type AddBiodataState } from '@/app/actions/biodata'
import { useLang, type DictKey } from '@/lib/i18n'
import {
  districts,
  genderLabel,
  genders,
  maritalLabel,
  maritals,
  religionLabel,
  religions,
} from '@/lib/biodata-options'

const inputClass =
  'w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30'

function Field({
  label,
  required,
  children,
  hint,
}: {
  label: string
  required?: boolean
  children: ReactNode
  hint?: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs leading-relaxed text-muted-foreground">{hint}</span>}
    </label>
  )
}

export function AddBiodataForm({ onDone }: { onDone: () => void }) {
  const { t, l, lang } = useLang()
  const router = useRouter()
  const [state, action, pending] = useActionState<AddBiodataState, FormData>(addBiodata, null)

  useEffect(() => {
    if (state?.ok) router.refresh()
  }, [state, router])

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
        <p className="font-serif text-xl">{t('success')}</p>
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
          {lang === 'bn'
            ? 'পরবর্তীতে নিজের মোবাইল নম্বর ও ৮ ডিজিট পাসওয়ার্ড দিয়ে “আমার বায়োডাটা” পেজ থেকে তথ্য এডিট বা ডিলিট করতে পারবেন।'
            : 'You can edit or delete this biodata anytime from “My Biodata” using your mobile number and 8-digit password.'}
        </p>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:opacity-90"
        >
          {t('close')}
        </button>
      </div>
    )
  }

  const text = (key: DictKey, max: number, required = false) => (
    <Field label={t(key)} required={required}>
      <input name={key} maxLength={max} required={required} className={inputClass} />
    </Field>
  )

  const area = (key: DictKey, max: number) => (
    <Field label={t(key)}>
      <textarea name={key} maxLength={max} rows={3} className={inputClass} />
    </Field>
  )

  return (
    <form action={action} className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-muted-foreground">{t('formText')}</p>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-serif text-lg text-primary">{t('sectionBasic')}</legend>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">
            {t('gender')}
            <span className="text-destructive"> *</span>
          </span>
          <div className="grid grid-cols-2 gap-3">
            {genders.map((g) => (
              <label
                key={g}
                className="flex cursor-pointer items-center justify-center rounded-xl border border-input px-3 py-3 font-semibold transition has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground"
              >
                <input type="radio" name="gender" value={g} required className="sr-only" />
                {l(genderLabel[g])}
              </label>
            ))}
          </div>
        </div>

        {text('name', 80, true)}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('religion')} required>
            <select name="religion" required defaultValue="" className={inputClass}>
              <option value="" disabled>{t('choose')}</option>
              {religions.map((r) => (
                <option key={r} value={r}>{l(religionLabel[r])}</option>
              ))}
            </select>
          </Field>
          <Field label={t('marital')} required>
            <select name="marital" required defaultValue="unmarried" className={inputClass}>
              {maritals.map((m) => (
                <option key={m} value={m}>{l(maritalLabel[m])}</option>
              ))}
            </select>
          </Field>
          <Field label={t('age')} required>
            <input name="age" type="number" min={18} max={80} required inputMode="numeric" className={inputClass} />
          </Field>
          <Field label={t('district')} required>
            <select name="district" required defaultValue="" className={inputClass}>
              <option value="" disabled>{t('choose')}</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </Field>
          {text('height', 30)}
          {text('complexion', 30)}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-serif text-lg text-primary">{t('sectionCareer')}</legend>
        {text('education', 150)}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {text('profession', 100)}
          {text('income', 50)}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-serif text-lg text-primary">{t('sectionFamily')}</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {text('father', 150)}
          {text('mother', 150)}
        </div>
        {text('siblings', 150)}
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-serif text-lg text-primary">{t('sectionMore')}</legend>
        {area('about', 600)}
        {area('expectation', 600)}
        <Field label={t('phone')} required hint={t('phoneHint')}>
          <input
            name="phone"
            type="tel"
            required
            maxLength={20}
            pattern="\+?[0-9\s\-]{8,20}"
            inputMode="tel"
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label={lang === 'bn' ? 'মালিকানা মোবাইল নম্বর (এডিট/ডিলিটের জন্য)' : 'Owner Mobile (For Edit/Delete)'}
            required
            hint={
              lang === 'bn'
                ? 'এই নম্বর দিয়ে “আমার বায়োডাটা” পেজে ঢুকবেন।'
                : 'Used to find your biodata on “My Biodata”.'
            }
          >
            <input
              name="owner_phone"
              type="tel"
              required
              maxLength={20}
              pattern="\+?[0-9\s\-]{8,20}"
              inputMode="tel"
              placeholder="01XXXXXXXXX"
              className={inputClass}
            />
          </Field>

          <Field
            label={lang === 'bn' ? '৮ ডিজিট পাসওয়ার্ড *' : '8-Digit Password *'}
            required
            hint={
              lang === 'bn'
                ? 'মনে রাখুন—পরে বায়োডাটা এডিট বা ডিলিট করতে লাগবে।'
                : 'Save this—required later to edit or delete.'
            }
          >
            <input
              name="access_password"
              type="password"
              required
              minLength={8}
              maxLength={32}
              placeholder="12345678"
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      {state && !state.ok && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {t('errorGeneric')} {state.error ? `(${state.error})` : ''}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="sticky bottom-0 rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? t('submitting') : t('submit')}
      </button>
    </form>
  )
}