import { supabase } from '@/lib/supabase'
import { BiodataApp } from '@/components/biodata-app'
import type { PublicBiodata } from '@/lib/biodata-options'

export const dynamic = 'force-dynamic'

const demoBiodatas = [
  {
    id: 1,
    biodataCode: 'BB-1024',
    gender: 'groom',
    name: 'আরিফুর রহমান',
    age: 28,
    religion: 'islam',
    marital: 'unmarried',
    district: 'ঢাকা',
    height: "৫' ৮\"",
    complexion: 'শ্যামবর্ণ',
    education: 'B.Sc in CSE (কলেজ / ভার্সিটি)',
    profession: 'সফটওয়্যার ইঞ্জিনিয়ার',
    income: '৮৫,০০০ টাকা',
    father: 'অবসরপ্রাপ্ত সরকারি কর্মকর্তা',
    mother: 'গৃহিণী',
    siblings: '১ ভাই, ১ বোন',
    about: 'নিয়মিত নামাজ আদায় করি, পরিবারকেন্দ্রিক ও শান্ত স্বভাবের।',
    expectation: 'দ্বীনদার, শিক্ষিত ও মার্জিত মুসলিম জীবনসঙ্গী প্রত্যাশা করি।',
  },
  {
    id: 2,
    biodataCode: 'BB-1025',
    gender: 'bride',
    name: 'নুসরাত জাহান',
    age: 24,
    religion: 'islam',
    marital: 'unmarried',
    district: 'চট্টগ্রাম',
    height: "৫' ৩\"",
    complexion: 'উজ্জ্বল শ্যামবর্ণ',
    education: 'M.A in English (কলেজ / ভার্সিটি)',
    profession: 'প্রভাষক',
    income: '৪৫,০০০ টাকা',
    father: 'ব্যবসায়ী',
    mother: 'গৃহিণী',
    siblings: '২ বোন',
    about: 'পর্দা ও নামাজের সাথে চলি, পড়তে ও পরিবারকে সময় দিতে ভালোবাসি।',
    expectation: 'সৎ, দায়িত্বশীল ও শালীন মুসলিম জীবনসঙ্গী কাম্য।',
  },
  {
    id: 3,
    biodataCode: 'BB-1026',
    gender: 'groom',
    name: 'তাওহীদুল ইসলাম',
    age: 27,
    religion: 'islam',
    marital: 'unmarried',
    district: 'সিলেট',
    height: "৫' ৭\"",
    complexion: 'শ্যামবর্ণ',
    education: 'দাওরায়ে হাদিস / কামিল (মাদ্রাসা)',
    profession: 'শিক্ষক ও খতিব',
    income: '৩৫,০০০ টাকা',
    father: 'কৃষি ও ব্যবসা',
    mother: 'গৃহিণী',
    siblings: '২ ভাই, ১ বোন',
    about: 'সুন্নাহ অনুসারী ও নিয়মিত নামাজি, পারিবারিকভাবে শিক্ষিত পরিবেশে বড় হয়েছি।',
    expectation: 'দ্বীনি বোঝাপড়া আছে এমন শালীন ও পরিবারকেন্দ্রিক জীবনসঙ্গী চাই।',
  },
] as unknown as PublicBiodata[]

function normalizeGender(val: unknown): 'groom' | 'bride' {
  if (val === 'bride' || val === 'female') return 'bride'
  return 'groom'
}

export default async function HomePage() {
  try {
    const { data, error } = await supabase
      .from('biodata')
      .select('*')
      .order('created_at', { ascending: false })

    if (error || !data || data.length === 0) {
      return <BiodataApp items={demoBiodatas} />
    }

    const dbItems = data.map((row) => ({
      ...row,
      id: row.id,
      biodataCode: row.biodata_code ?? undefined,
      gender: normalizeGender(row.gender),
      age: Number(row.age) || 18,
      religion: row.religion || 'islam',
      marital: row.marital || 'unmarried',
      district: row.district || 'ঢাকা',
    })) as unknown as PublicBiodata[]

    return <BiodataApp items={[...dbItems, ...demoBiodatas]} />
  } catch {
    return <BiodataApp items={demoBiodatas} />
  }
}