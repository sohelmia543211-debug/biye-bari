'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

export type Lang = 'bn' | 'en'
export type Localized = { bn: string; en: string }

const dict = {
  brand: { bn: 'বিয়ে বাড়ি', en: 'Biye Bari' },
  switchLang: { bn: 'English', en: 'বাংলা' },
  addBiodata: { bn: 'বায়োডাটা যোগ করুন', en: 'Add biodata' },
  browse: { bn: 'বায়োডাটা দেখুন', en: 'Browse biodata' },

  heroEyebrow: { bn: 'সকল ধর্মের মানুষের জন্য ঘটকালি', en: 'Matchmaking for every faith' },
  heroTitle: { bn: 'আপনার জীবনসঙ্গী খুঁজুন, পরিবারের সম্মতিতে', en: 'Find your life partner, with your family’s blessing' },
  heroText: {
    bn: 'মুসলিম, হিন্দু, খ্রিস্টান, বৌদ্ধ — সবার জন্য। পাত্র-পাত্রীর বায়োডাটা দেখুন, ধর্ম ও এলাকা অনুযায়ী বাছাই করুন, আর নিজের বায়োডাটা যোগ করুন।',
    en: 'For Muslims, Hindus, Christians, Buddhists — everyone. Browse biodata, filter by faith and location, and add your own.',
  },
  heroImageAlt: {
    bn: 'বিয়ের সাজে সাজানো ফুলের মালা ও হাতে মেহেদি',
    en: 'Wedding flowers and hands decorated with henna',
  },
  statTotal: { bn: 'মোট বায়োডাটা', en: 'Total biodata' },

  filterTitle: { bn: 'বাছাই করুন', en: 'Filter' },
  lookingFor: { bn: 'যাকে খুঁজছেন', en: 'Looking for' },
  all: { bn: 'সব', en: 'All' },
  religion: { bn: 'ধর্ম', en: 'Religion' },
  marital: { bn: 'বৈবাহিক অবস্থা', en: 'Marital status' },
  district: { bn: 'জেলা', en: 'District' },
  ageRange: { bn: 'বয়স', en: 'Age' },
  ageMin: { bn: 'সর্বনিম্ন', en: 'Min' },
  ageMax: { bn: 'সর্বোচ্চ', en: 'Max' },
  search: { bn: 'নাম, পেশা বা শিক্ষা দিয়ে খুঁজুন', en: 'Search name, profession or education' },
  reset: { bn: 'রিসেট', en: 'Reset' },
  results: { bn: 'টি বায়োডাটা পাওয়া গেছে', en: 'biodata found' },
  empty: { bn: 'এই বাছাইয়ে কোনো বায়োডাটা নেই। ফিল্টার পরিবর্তন করে দেখুন।', en: 'No biodata match these filters. Try changing them.' },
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
  education: { bn: 'শিক্ষা', en: 'Education' },
  profession: { bn: 'পেশা', en: 'Profession' },
  income: { bn: 'মাসিক আয়', en: 'Monthly income' },
  father: { bn: 'পিতা', en: 'Father' },
  mother: { bn: 'মাতা', en: 'Mother' },
  siblings: { bn: 'ভাই-বোন', en: 'Siblings' },
  about: { bn: 'নিজের সম্পর্কে', en: 'About' },
  expectation: { bn: 'যেমন জীবনসঙ্গী চাই', en: 'Partner expectations' },
  phone: { bn: 'অভিভাবকের মোবাইল নম্বর', en: 'Guardian’s mobile number' },
  phoneHint: {
    bn: 'নম্বরটি সাইটে প্রকাশ হবে না, শুধু ঘটক যোগাযোগের জন্য ব্যবহার করবেন।',
    en: 'Not shown publicly — only our matchmaker uses it to contact you.',
  },
  choose: { bn: 'বাছাই করুন', en: 'Select' },

  sectionBasic: { bn: 'মূল তথ্য', en: 'Basic info' },
  sectionCareer: { bn: 'শিক্ষা ও পেশা', en: 'Education & career' },
  sectionFamily: { bn: 'পারিবারিক তথ্য', en: 'Family' },
  sectionMore: { bn: 'আরও কিছু', en: 'More' },

  formTitle: { bn: 'নতুন বায়োডাটা যোগ করুন', en: 'Add a new biodata' },
  formText: {
    bn: '* চিহ্নিত ঘরগুলো অবশ্যই পূরণ করুন। জমা দেওয়ার পর বায়োডাটা তালিকায় দেখা যাবে।',
    en: 'Fields marked * are required. Your biodata appears in the list after submitting.',
  },
  submit: { bn: 'জমা দিন', en: 'Submit' },
  submitting: { bn: 'জমা হচ্ছে...', en: 'Submitting...' },
  success: { bn: 'আপনার বায়োডাটা সফলভাবে যোগ হয়েছে।', en: 'Your biodata has been added.' },
  errorGeneric: { bn: 'কিছু তথ্য সঠিক নয়। আবার দেখে নিন।', en: 'Some details are invalid. Please check again.' },

  contactTitle: { bn: 'আগ্রহী?', en: 'Interested?' },
  contactText: {
    bn: 'এই বায়োডাটার নম্বর উল্লেখ করে আমাদের ইমেইল করুন, ঘটক দুই পরিবারের মধ্যে যোগাযোগ করিয়ে দেবেন।',
    en: 'Email us quoting this biodata number and our matchmaker will connect both families.',
  },

  footerText: {
    bn: 'বিশ্বাস, সম্মান ও পরিবারের সম্মতিতে — সকল ধর্মের মানুষের জন্য।',
    en: 'Built on trust, respect and family consent — for people of every faith.',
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