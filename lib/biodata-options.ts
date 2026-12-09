import type { Localized } from './i18n'

export const genders = ['groom', 'bride'] as const
export const religions = ['islam', 'hindu', 'christian', 'buddhist', 'other'] as const
export const maritals = ['unmarried', 'divorced', 'widowed'] as const

export type Gender = (typeof genders)[number]
export type Religion = (typeof religions)[number]
export type Marital = (typeof maritals)[number]

export const genderLabel: Record<Gender, Localized> = {
  groom: { bn: 'পাত্র', en: 'Groom' },
  bride: { bn: 'পাত্রী', en: 'Bride' },
}

export const religionLabel: Record<Religion, Localized> = {
  islam: { bn: 'ইসলাম', en: 'Islam' },
  hindu: { bn: 'হিন্দু', en: 'Hindu' },
  christian: { bn: 'খ্রিস্টান', en: 'Christian' },
  buddhist: { bn: 'বৌদ্ধ', en: 'Buddhist' },
  other: { bn: 'অন্যান্য', en: 'Other' },
}

export const maritalLabel: Record<Marital, Localized> = {
  unmarried: { bn: 'অবিবাহিত', en: 'Never married' },
  divorced: { bn: 'ডিভোর্সি', en: 'Divorced' },
  widowed: { bn: 'বিধবা / বিপত্নীক', en: 'Widowed' },
}

export const districts = [
  'ঢাকা', 'চট্টগ্রাম', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'সিলেট', 'রংপুর', 'ময়মনসিংহ',
  'গাজীপুর', 'নারায়ণগঞ্জ', 'কুমিল্লা', 'নোয়াখালী', 'ফেনী', 'কক্সবাজার', 'বগুড়া',
  'দিনাজপুর', 'যশোর', 'কুষ্টিয়া', 'পাবনা', 'টাঙ্গাইল', 'ফরিদপুর', 'জামালপুর',
  'নেত্রকোনা', 'কিশোরগঞ্জ', 'ব্রাহ্মণবাড়িয়া', 'চাঁদপুর', 'লক্ষ্মীপুর', 'সুনামগঞ্জ',
  'মৌলভীবাজার', 'হবিগঞ্জ', 'সাতক্ষীরা', 'বাগেরহাট', 'পটুয়াখালী', 'ভোলা', 'অন্যান্য',
]

export type PublicBiodata = {
  id: number
  gender: Gender
  name: string
  age: number
  religion: Religion
  marital: Marital
  district: string
  height: string
  complexion: string
  education: string
  profession: string
  income: string
  father: string
  mother: string
  siblings: string
  about: string
  expectation: string
}

export function biodataCode(id: number) {
  return `BB-${String(id).padStart(4, '0')}`
}
