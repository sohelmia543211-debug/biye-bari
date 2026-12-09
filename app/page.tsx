import type { PublicBiodata } from '@/lib/biodata-options'
import { BiodataApp } from '@/components/biodata-app'

export const dynamic = 'force-dynamic'

const demoBiodatas: PublicBiodata[] = [
  {
    id: 1,
    gender: 'male',
    name: 'আরিফুর রহমান',
    age: 28,
    religion: 'ইসলাম',
    marital: 'অবিবাহিত',
    district: 'ঢাকা',
    height: "৫' ৮\"",
    complexion: 'শ্যামবর্ণ',
    education: 'B.Sc in CSE',
    profession: 'সফটওয়্যার ইঞ্জিনিয়ার',
    income: '৮৫,০০০ টাকা',
    father: 'অবসরপ্রাপ্ত সরকারি কর্মকর্তা',
    mother: 'গৃহিণী',
    siblings: '১ ভাই, ১ বোন',
    about: 'নিয়মিত নামাজ আদায় করি, পরিবারকেন্দ্রিক ও শান্ত স্বভাবের।',
    expectation: 'দ্বীনদার, শিক্ষিত ও মার্জিত জীবনসঙ্গী প্রত্যাশা করি।',
  } as PublicBiodata,
  {
    id: 2,
    gender: 'female',
    name: 'নুসরাত জাহান',
    age: 24,
    religion: 'ইসলাম',
    marital: 'অবিবাহিত',
    district: 'চট্টগ্রাম',
    height: "৫' ৩\"",
    complexion: 'উজ্জ্বল শ্যামবর্ণ',
    education: 'M.A in English',
    profession: 'প্রভাষক',
    income: '৪৫,০০০ টাকা',
    father: 'ব্যবসায়ী',
    mother: 'গৃহিণী',
    siblings: '২ বোন',
    about: 'পড়তে ও নতুন কিছু শিখতে ভালোবাসি, পারিবারিক মূল্যবোধে বিশ্বাসী।',
    expectation: 'সৎ, দায়িত্বশীল ও সম্মানজনক জীবনসঙ্গী কাম্য।',
  } as PublicBiodata,
]

export default async function HomePage() {
  return <BiodataApp items={demoBiodatas} />
}