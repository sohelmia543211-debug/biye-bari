'use server'

import { revalidatePath } from 'next/cache'
import { supabase } from '@/lib/supabase'
import { genders, maritals, religions } from '@/lib/biodata-options'

export type AddBiodataState = {
  ok: boolean
  error?: string
  id?: number | string
} | null

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function cleanText(form: FormData, key: string, max: number, required = false): string {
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

export async function addBiodata(
  _prev: AddBiodataState,
  form: FormData,
): Promise<AddBiodataState> {
  try {
    const userId = cleanText(form, 'user_id', 64, true)
    if (!UUID_REGEX.test(userId)) throw new Error('invalid:user_id')

    const age = Number(form.get('age'))
    if (!Number.isInteger(age) || age < 18 || age > 80) throw new Error('invalid:age')

    const phone = cleanText(form, 'phone', 20, true)
    if (!/^\+?[0-9\s\-]{8,20}$/.test(phone)) throw new Error('invalid:phone')

    const ownerPhone = cleanText(form, 'owner_phone', 20, false) || phone
    if (!/^\+?[0-9\s\-]{8,20}$/.test(ownerPhone)) throw new Error('invalid:owner_phone')

    const accessPassword = cleanText(form, 'access_password', 32, false)
    if (accessPassword && accessPassword.length < 8) {
      throw new Error('invalid:access_password')
    }

    const birthYear = cleanText(form, 'birth_year', 10, false)
    const gender = oneOf(form, 'gender', genders)
    const religion = oneOf(form, 'religion', religions)
    const marital = oneOf(form, 'marital', maritals)
    const name = cleanText(form, 'name', 80, true)
    const district = cleanText(form, 'district', 40, true)

    const payload: Record<string, unknown> = {
      user_id: userId,
      gender,
      name,
      age,
      height: cleanText(form, 'height', 30),
      complexion: cleanText(form, 'complexion', 30),
      religion,
      marital,
      district,
      education: cleanText(form, 'education', 150),
      profession: cleanText(form, 'profession', 100),
      income: cleanText(form, 'income', 50),
      father: cleanText(form, 'father', 150),
      mother: cleanText(form, 'mother', 150),
      siblings: cleanText(form, 'siblings', 150),
      about: cleanText(form, 'about', 600),
      expectation: cleanText(form, 'expectation', 600),
      guardian_phone: phone,
      owner_phone: ownerPhone,
      is_approved: true,
    }

    if (birthYear) {
      payload.birth_year = birthYear
    }

    if (accessPassword) {
      payload.access_password = accessPassword
    }

    const { data, error } = await supabase
      .from('biodata')
      .insert([payload])
      .select('id')
      .single()

    if (error) {
      return { ok: false, error: error.message }
    }

    revalidatePath('/')
    revalidatePath('/my-biodata')

    return { ok: true, id: data?.id }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown'
    return { ok: false, error: message }
  }
}