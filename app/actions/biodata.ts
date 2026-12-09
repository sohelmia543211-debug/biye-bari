'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { biodatas } from '@/lib/db/schema'
import { genders, maritals, religions } from '@/lib/biodata-options'

export type AddBiodataState = { ok: boolean; error?: string; id?: number } | null

function text(form: FormData, key: string, max: number, required = false) {
  const raw = form.get(key)
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (required && !value) throw new Error(`missing:${key}`)
  if (value.length > max) throw new Error(`too_long:${key}`)
  return value
}

function oneOf<T extends readonly string[]>(form: FormData, key: string, list: T): T[number] {
  const value = form.get(key)
  if (typeof value !== 'string' || !list.includes(value)) throw new Error(`invalid:${key}`)
  return value as T[number]
}

export async function addBiodata(_prev: AddBiodataState, form: FormData): Promise<AddBiodataState> {
  try {
    const age = Number(form.get('age'))
    if (!Number.isInteger(age) || age < 18 || age > 80) throw new Error('invalid:age')

    const phone = text(form, 'phone', 20, true)
    if (!/^\+?[0-9\s-]{8,20}$/.test(phone)) throw new Error('invalid:phone')

    const [row] = await db
      .insert(biodatas)
      .values({
        gender: oneOf(form, 'gender', genders),
        religion: oneOf(form, 'religion', religions),
        marital: oneOf(form, 'marital', maritals),
        name: text(form, 'name', 80, true),
        age,
        district: text(form, 'district', 40, true),
        height: text(form, 'height', 30),
        complexion: text(form, 'complexion', 30),
        education: text(form, 'education', 150),
        profession: text(form, 'profession', 100),
        income: text(form, 'income', 50),
        father: text(form, 'father', 150),
        mother: text(form, 'mother', 150),
        siblings: text(form, 'siblings', 150),
        about: text(form, 'about', 600),
        expectation: text(form, 'expectation', 600),
        contactPhone: phone,
      })
      .returning({ id: biodatas.id })

    revalidatePath('/')
    return { ok: true, id: row.id }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown'
    return { ok: false, error: message }
  }
}
