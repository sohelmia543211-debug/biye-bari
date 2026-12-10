'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

export type Lang = 'bn' | 'en'
export type Localized = { bn: string; en: string }

const dict = {
  brand: { bn: 'বিয়ে বাড়ি', en: 'Biye Bari' },
  switchLang: { bn: 'English', en: 'বাংলা' },
  addBiodata: { bn: 'বায়োডাটা যোগ করুন', en: 'Add biodata' },
  browse: { bn: 'বায়োডাটা দেখুন', en: 'Browse biodata' },

  heroEyebrow: {
    bn: 'শুধু মুসলিম পাত্র-পাত্রীর জন্য • শালীন মাধ্যম',
    en: 'Exclusively for Muslim brothers & sisters • Modest platform',
  },
  heroTitle: {
    bn: 'শালীনতা ও পরিবারের সম্মতিতে জীবনসঙ্গী খুঁজুন',
    en: 'Find your life partner with modesty and family consent',
  },
  heroText: {
    bn: 'কলেজ, ভার্সিটি, মাদ্রাসা বা যেকোনো পেশার মুসলিম পাত্র-পাত্রীর জন্য ছবি ছাড়া পরিবারকেন্দ্রিক বায়োডাটা মাধ্যম। যোগ্যতা ও এলাকা অনুযায়ী বাছাই করুন, আর অভিভাবকের সম্মতিতে বায়োডাটা যোগ করুন।',
    en: 'A photo-free, family-centered biodata platform for Muslim brides and grooms from college, university, madrasa, or any profession. Filter by background and district, and submit your biodata with family approval.',
  },
  heroImageAlt: {
    bn: 'খিলান ফ্রেমে পবিত্র বন্ধনের প্রতীকী জ্যামিতিক নকশা',
    en: 'Symbolic Islamic geometric arch motif representing sacred union',
  },
  statTotal: { bn: 'মোট বায়োডাটা', en: 'Total biodata' },

  filterTitle: { bn: 'বাছাই করুন', en: 'Filter' },
  lookingFor: { bn: 'যাকে খুঁজছেন', en: 'Looking for' },
  all: { bn: 'সব', en: 'All' },
  religion: { bn: 'ধর্মীয় পটভূমি', en: 'Religious background' },
  marital: { bn: 'বৈবাহিক অবস্থা', en: 'Marital status' },
  district: { bn: 'জেলা', en: 'District' },
  ageRange: { bn: 'বয়স', en: 'Age' },
  ageMin: { bn: 'সর্বনিম্ন', en: 'Min' },
  ageMax: { bn: 'সর্বোচ্চ', en: 'Max' },
  search: {
    bn: 'নাম, কোড, পেশা বা শিক্ষা দিয়ে খুঁজুন',
    en: 'Search name, code, profession or education',
  },
  reset: { bn: 'রিসেট', en: 'Reset' },
  results: { bn: 'টি বায়োডাটা পাওয়া গেছে', en: 'biodata found' },
  empty: {
    bn: 'এই বাছাইয়ে কোনো বায়োডাটা নেই। ফিল্টার পরিবর্তন করে দেখুন।',
    en: 'No biodata match these filters. Try changing them.',
  },
  showFilters: { bn: 'ফিল্টার', en: 'Filters' },

  years: { bn: 'বছর', en: 'yrs' },
  viewDetails: { bn: 'বিস্তারিত দেখুন', en: 'View details' },
  close: { bn: 'বন্ধ করুন', en: 'Close' },
  print: { bn: 'প্রিন্ট', en: 'Print' },

  name: { bn: 'নাম', en: 'Name' },
  gender: { bn: 'আমি', en: 'I am a' },
  age: { bn: 'বয়স', en: 'Age' },
  height: { bn: 'উচ্চতা', en: 'Height' },
  complexion: { bn: 'গায়ের রং', en: 'Complexion' },
  education: { bn: 'শিক্ষাগত যোগ্যতা', en: 'Education' },
  profession: { bn: 'পেশা', en: 'Profession' },
  income: { bn: 'মাসিক আয়', en: 'Monthly income' },
  father: { bn: 'পিতা', en: 'Father' },
  mother: { bn: 'মাতা', en: 'Mother' },
  siblings: { bn: 'ভাই-বোন', en: 'Siblings' },
  about: { bn: 'নিজের সম্পর্কে ও দ্বীনি চর্চা', en: 'About & daily practice' },
  expectation: { bn: 'যেমন জীবনসঙ্গী চাই', en: 'Partner expectations' },
  phone: { bn: 'অভিভাবকের মোবাইল / WhatsApp নম্বর', en: 'Guardian’s mobile / WhatsApp number' },
  phoneHint: {
    bn: 'নম্বরটি জনসমক্ষে প্রকাশ হবে না; শুধু অভিভাবক বা মধ্যস্থতার মাধ্যমে যোগাযোগের জন্য সংরক্ষিত থাকবে।',
    en: 'Not displayed publicly — kept strictly for guardian-led or mediated communication.',
  },
  choose: { bn: 'বাছাই করুন', en: 'Select' },

  sectionBasic: { bn: 'মূল তথ্য', en: 'Basic info' },
  sectionCareer: { bn: 'শিক্ষা ও পেশা', en: 'Education & career' },
  sectionFamily: { bn: 'পারিবারিক তথ্য', en: 'Family' },
  sectionMore: { bn: 'অতিরিক্ত তথ্য ও অভিভাবক', en: 'Additional details & guardian' },

  formTitle: { bn: 'নতুন মুসলিম বায়োডাটা যোগ করুন', en: 'Add a new Muslim biodata' },
  formText: {
    bn: '* চিহ্নিত ঘরগুলো অবশ্যই পূরণ করুন। জমা দেওয়ার পর বায়োডাটা তালিকায় দেখা যাবে।',
    en: 'Fields marked * are required. Your biodata appears in the directory after submission.',
  },
  submit: { bn: 'জমা দিন', en: 'Submit' },
  submitting: { bn: 'জমা হচ্ছে...', en: 'Submitting...' },
  success: {
    bn: 'আপনার বায়োডাটা সফলভাবে জমা হয়েছে।',
    en: 'Your biodata has been submitted.',
  },
  errorGeneric: {
    bn: 'কিছু তথ্য সঠিক নয়। আবার দেখে নিন।',
    en: 'Some details are invalid. Please check again.',
  },

  contactTitle: { bn: 'আগ্রহী?', en: 'Interested?' },
  contactText: {
    bn: 'এই বায়োডাটার কোড/নম্বর উল্লেখ করে অভিভাবকের মাধ্যমে যোগাযোগ করুন; শালীনতা ও গোপনীয়তা বজায় রেখে দুই পরিবারের মধ্যে সমন্বয় করা হবে।',
    en: 'Reach out quoting this biodata code so guardians can coordinate respectfully with full privacy.',
  },

  footerText: {
    bn: 'শালীনতা, আমানত ও পরিবারের সম্মতিতে — মুসলিম পাত্র-পাত্রীর জন্য।',
    en: 'Built on modesty, trust and family consent — for Muslim brothers and sisters.',
  },
} satisfies Record<string, Localized>

export type DictKey = keyof typeof dict

type LangContextValue = {
  lang: Lang
  toggle: () => void
  t: (key: DictKey) => string
  l: (value: Localized | string | null | undefined) => string
}

const LangContext = createContext<LangContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('bn')
  const value: LangContextValue = {
    lang,
    toggle: () => setLang((prev) => (prev === 'bn' ? 'en' : 'bn')),
    t: (key) => dict[key][lang],
    l: (v) => {
      if (!v) return ''
      if (typeof v === 'string') return v
      return v[lang] ?? v.bn ?? v.en ?? ''
    },
  }
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used within LanguageProvider')
  return ctx
}