'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'

type GenderChoice = 'male' | 'female'
type ProfessionChoice =
  | 'all'
  | 'student'
  | 'govt_job'
  | 'private_job'
  | 'business'
  | 'teacher_alim'
  | 'other'

type DistrictOption = {
  id: string
  name_bn: string
  name_en?: string | null
}

type UpazilaOption = {
  id: string
  district_id: string
  name_bn: string
  name_en?: string | null
}

const PROFESSION_OPTIONS: { value: ProfessionChoice; labelBn: string; labelEn: string }[] = [
  { value: 'student', labelBn: 'শিক্ষার্থী', labelEn: 'Student' },
  { value: 'govt_job', labelBn: 'সরকারি চাকরি', labelEn: 'Government Job' },
  { value: 'private_job', labelBn: 'বেসরকারি চাকরি', labelEn: 'Private Job' },
  { value: 'business', labelBn: 'ব্যবসা / উদ্যোক্তা', labelEn: 'Business' },
  { value: 'teacher_alim', labelBn: 'শিক্ষক / আলেম-ইমাম', labelEn: 'Teacher / Alim-Imam' },
  { value: 'other', labelBn: 'অন্যান্য (Other)', labelEn: 'Other (Custom)' },
  { value: 'all', labelBn: 'সকল পেশা / যেকোনো', labelEn: 'General / Any' },
]

const inputClass =
  'w-full rounded-xl border border-[#D4AF37]/45 bg-[#FDF8F2]/60 px-3.5 py-2.5 text-sm text-[#2A1418] outline-none transition focus:border-[#7A1C24] focus:bg-white'

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold tracking-wide text-[#4A262D]">
        {label}
        {required && <span className="text-[#7A1C24]"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs leading-relaxed text-[#6E4B52]">{hint}</span>}
    </label>
  )
}

export function AddBiodataForm({ onDone }: { onDone: () => void }) {
  const { lang } = useLang()
  const router = useRouter()

  // ১. পাত্র / পাত্রী সুইচ
  const [gender, setGender] = useState<GenderChoice>('male')

  // ২. ব্যক্তিগত পরিচিতি
  const [name, setName] = useState('')
  const [birthYear, setBirthYear] = useState('')
  const [age, setAge] = useState('24')
  const [marital, setMarital] = useState('unmarried')
  const [height, setHeight] = useState('')
  const [weightAndBlood, setWeightAndBlood] = useState('')
  const [complexion, setComplexion] = useState('medium_fair')
  const [healthStatus, setHealthStatus] = useState('')

  // ৩. লোকেশন (Supabase districts ও upazilas থেকে ২টা ড্রপডাউন + ঐচ্ছিক ইউনিয়ন)
  const [districts, setDistricts] = useState<DistrictOption[]>([])
  const [upazilas, setUpazilas] = useState<UpazilaOption[]>([])
  const [districtId, setDistrictId] = useState('')
  const [districtName, setDistrictName] = useState('')
  const [upazilaName, setUpazilaName] = useState('')
  const [unionArea, setUnionArea] = useState('')
  const [presentAddress, setPresentAddress] = useState('')

  // ৪. শিক্ষা ও পেশা (৭টি ক্যাটাগরি + other কাস্টম ইনপুট ঘর)
  const [educationMedium, setEducationMedium] = useState('madrasa_and_general')
  const [education, setEducation] = useState('')
  const [professionCategory, setProfessionCategory] = useState<ProfessionChoice>('student')
  const [customProfession, setCustomProfession] = useState('')
  const [professionNote, setProfessionNote] = useState('')
  const [monthlyIncome, setMonthlyIncome] = useState('')

  // ৫. পাত্র/পাত্রী অনুযায়ী বদলানো দ্বীনি ও বিয়ে-পরবর্তী ঘর
  const [madhhabOrManhaj, setMadhhabOrManhaj] = useState('')
  const [prayerHabit, setPrayerHabit] = useState('')
  const [modestyPractice, setModestyPractice] = useState('')
  const [afterMarriagePlan, setAfterMarriagePlan] = useState('')
  const [marriageArrangement, setMarriageArrangement] = useState('')

  // ৬. পরিবার (বাবা-মা, ভাই-বোন ও পারিবারিক অবস্থা)
  const [parentsInfo, setParentsInfo] = useState('')
  const [siblingsInfo, setSiblingsInfo] = useState('')
  const [familyDetails, setFamilyDetails] = useState('')

  // ৭. প্রত্যাশা ও অভিভাবকের যোগাযোগ
  const [partnerExpectation, setPartnerExpectation] = useState('')
  const [guardianName, setGuardianName] = useState('')
  const [guardianPhone, setGuardianPhone] = useState('')
  const [about, setAbout] = useState('')

  const [loadingLocations, setLoadingLocations] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function fetchDistricts() {
      setLoadingLocations(true)
      const { data, error } = await supabase
        .from('districts')
        .select('id, name_bn, name_en')
        .order('sort_order', { ascending: true })
        .order('name_bn', { ascending: true })

      if (!active) return
      if (error) {
        setErrorMsg(
          lang === 'bn'
            ? `জেলার তালিকা লোড করা যায়নি: ${error.message}`
            : `Could not load districts: ${error.message}`,
        )
      } else if (data && data.length > 0) {
        setDistricts(data)
        setDistrictId(data[0].id)
        setDistrictName(data[0].name_bn)
      }
      setLoadingLocations(false)
    }

    fetchDistricts()
    return () => {
      active = false
    }
  }, [lang])

  useEffect(() => {
    let active = true

    async function fetchUpazilas() {
      if (!districtId) {
        setUpazilas([])
        setUpazilaName('')
        return
      }

      const { data, error } = await supabase
        .from('upazilas')
        .select('id, district_id, name_bn, name_en')
        .eq('district_id', districtId)
        .order('sort_order', { ascending: true })
        .order('name_bn', { ascending: true })

      if (!active) return
      if (error) {
        setErrorMsg(
          lang === 'bn'
            ? `থানা/উপজেলার তালিকা লোড করা যায়নি: ${error.message}`
            : `Could not load upazilas: ${error.message}`,
        )
      } else {
        const list = data ?? []
        setUpazilas(list)
        setUpazilaName(list[0]?.name_bn ?? '')
      }
    }

    fetchUpazilas()
    return () => {
      active = false
    }
  }, [districtId, lang])

  const handleDistrictSelect = (nextId: string) => {
    setDistrictId(nextId)
    const found = districts.find((d) => d.id === nextId)
    setDistrictName(found?.name_bn ?? '')
  }

  const finalProfession =
    professionCategory === 'other'
      ? customProfession.trim()
      : [
          PROFESSION_OPTIONS.find((item) => item.value === professionCategory)?.[
            lang === 'bn' ? 'labelBn' : 'labelEn'
          ],
          professionNote.trim(),
        ]
          .filter(Boolean)
          .join(' — ')

  const combinedFamilyDetails = [
    parentsInfo.trim() ? `বাবা-মা: ${parentsInfo.trim()}` : '',
    siblingsInfo.trim() ? `ভাই-বোন: ${siblingsInfo.trim()}` : '',
    familyDetails.trim(),
  ]
    .filter(Boolean)
    .join(' | ')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    const parsedAge = Number.parseInt(age, 10)
    if (!name.trim()) {
      setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে নাম লিখুন।' : 'Please enter a name.')
      return
    }
    if (Number.isNaN(parsedAge) || parsedAge < 18 || parsedAge > 85) {
      setErrorMsg(
        lang === 'bn' ? 'বয়স ১৮ থেকে ৮৫ বছরের মধ্যে হতে হবে।' : 'Age must be between 18 and 85.',
      )
      return
    }
    if (!districtName || !upazilaName) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে জেলা এবং থানা/উপজেলা সিলেক্ট করুন।'
          : 'Please select district and upazila/thana.',
      )
      return
    }
    if (professionCategory === 'other' && !customProfession.trim()) {
      setErrorMsg(
        lang === 'bn'
          ? 'অন্যান্য (Other) সিলেক্ট করলে নিজের পেশা লিখুন।'
          : 'Please enter your profession when Other is selected.',
      )
      return
    }
    if (!guardianPhone.trim()) {
      setErrorMsg(
        lang === 'bn'
          ? 'অভিভাবকের মোবাইল নম্বর দিন।'
          : 'Please provide a guardian mobile number.',
      )
      return
    }

    setSubmitting(true)

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      const { error } = await supabase.from('biodata').insert([
        {
          user_id: session?.user?.id ?? null,
          gender,
          name: name.trim(),
          birth_year: birthYear.trim() || null,
          age: parsedAge,
          marital,
          height: height.trim() || null,
          weight_blood: weightAndBlood.trim() || null,
          complexion,
          health_status: healthStatus.trim() || null,
          district: districtName,
          upazila: upazilaName,
          union_area: unionArea.trim() || null,
          present_address: presentAddress.trim() || null,
          education_medium: educationMedium,
          education: education.trim() || null,
          profession_category: professionCategory,
          profession: finalProfession || null,
          monthly_income: gender === 'male' ? monthlyIncome.trim() || null : null,
          madhhab_manhaj: madhhabOrManhaj.trim() || null,
          prayer_habit: prayerHabit.trim() || null,
          modesty_practice: modestyPractice.trim() || null,
          after_marriage_plan: afterMarriagePlan.trim() || null,
          marriage_arrangement: marriageArrangement.trim() || null,
          parents_info: parentsInfo.trim() || null,
          siblings_info: siblingsInfo.trim() || null,
          family_details: combinedFamilyDetails || null,
          partner_expectation: partnerExpectation.trim() || null,
          guardian_name: guardianName.trim() || null,
          guardian_phone: guardianPhone.trim(),
          about: about.trim() || null,
          is_approved: true,
        },
      ])

      if (error) {
        setErrorMsg(
          lang === 'bn'
            ? `বায়োডাটা সেভ করতে সমস্যা হয়েছে: ${error.message}`
            : `Failed to save biodata: ${error.message}`,
        )
        setSubmitting(false)
        return
      }

      setSubmitted(true)
      router.refresh()
    } catch {
      setErrorMsg(
        lang === 'bn'
          ? 'সার্ভারে সংযোগ করা যায়নি। আবার চেষ্টা করুন।'
          : 'Unable to connect to server. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#D4AF37]/50 bg-[#FDF8F2] px-6 py-10 text-center">
        <CheckCircle2 className="size-12 text-[#7A1C24]" aria-hidden="true" />
        <h2 className="font-serif text-2xl font-bold text-[#7A1C24]">
          {lang === 'bn' ? 'মাশাআল্লাহ! বায়োডাটা যুক্ত হয়েছে' : 'MashaAllah! Biodata Submitted'}
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-[#5C3A40]">
          {lang === 'bn'
            ? 'আপনার বায়োডাটা সফলভাবে সংরক্ষণ করা হয়েছে। “আমার বায়োডাটা” পেজ থেকে পরবর্তীতে তথ্য আপডেট বা মুছে ফেলতে পারবেন।'
            : 'Your biodata has been saved. You can manage or remove it later from “My Biodata”.'}
        </p>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full bg-[#7A1C24] px-6 py-2.5 text-sm font-bold text-[#FDF8F2] transition hover:bg-[#5E131A]"
        >
          {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-[#2A1418]">
      <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#FDF8F2] px-4 py-3 text-xs leading-relaxed text-[#5C3A40]">
        {lang === 'bn'
          ? 'মাদ্রাসা, হুজুর/আলেম কিংবা সাধারণ যেকোনো পেশার মুসলিম ভাই-বোনদের জন্য শালীন বায়োডাটা ফরম। শুরুতে পাত্র বা পাত্রী নির্বাচন করুন।'
          : 'A modest biodata form for madrasa scholars, professionals, students, and families. Start by selecting groom or bride.'}
      </div>

      {/* ১. পাত্র / পাত্রী সুইচ */}
      <fieldset className="flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/45 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="size-4 text-[#C59B27]" aria-hidden="true" />
            {lang === 'bn' ? 'পাত্র না পাত্রী?' : 'Groom or Bride?'}
          </span>
        </legend>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setGender('male')}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
              gender === 'male'
                ? 'border-[#7A1C24] bg-[#7A1C24] text-[#F7E7B4] shadow-xs'
                : 'border-[#D4AF37]/45 bg-[#FDF8F2] text-[#4A262D] hover:border-[#7A1C24]/40'
            }`}
          >
            {lang === 'bn' ? 'পাত্র (Groom)' : 'Groom'}
          </button>

          <button
            type="button"
            onClick={() => setGender('female')}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
              gender === 'female'
                ? 'border-[#7A1C24] bg-[#7A1C24] text-[#F7E7B4] shadow-xs'
                : 'border-[#D4AF37]/45 bg-[#FDF8F2] text-[#4A262D] hover:border-[#7A1C24]/40'
            }`}
          >
            {lang === 'bn' ? 'পাত্রী (Bride)' : 'Bride'}
          </button>
        </div>
      </fieldset>

      {/* ২. সাধারণ ও ব্যক্তিগত তথ্য */}
      <fieldset className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-4 text-[#C59B27]" aria-hidden="true" />
            {lang === 'bn' ? 'ব্যক্তিগত পরিচিতি' : 'Personal Details'}
          </span>
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={lang === 'bn' ? 'নাম' : 'Full Name'} required>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'bn' ? 'পুরো নাম লিখুন' : 'Enter full name'}
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'বয়স' : 'Age'} required>
            <input
              type="number"
              required
              min={18}
              max={85}
              inputMode="numeric"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'জন্মসাল (ঐচ্ছিক)' : 'Birth Year (Optional)'}>
            <input
              type="text"
              maxLength={20}
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: ২০০১' : 'e.g., 2001'}
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'} required>
            <select
              value={marital}
              onChange={(e) => setMarital(e.target.value)}
              className={inputClass}
            >
              <option value="unmarried">{lang === 'bn' ? 'অবিবাহিত' : 'Unmarried'}</option>
              <option value="divorced">{lang === 'bn' ? 'ডিভোর্সড' : 'Divorced'}</option>
              <option value="widowed">
                {lang === 'bn' ? 'বিপত্নীক / বিধবা' : 'Widowed'}
              </option>
            </select>
          </Field>

          <Field label={lang === 'bn' ? 'উচ্চতা' : 'Height'}>
            <input
              type="text"
              maxLength={40}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: ৫ ফিট ৬ ইঞ্চি' : 'e.g., 5 ft 6 in'}
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'ওজন ও রক্তের গ্রুপ (ঐচ্ছিক)' : 'Weight & Blood Group'}>
            <input
              type="text"
              maxLength={50}
              value={weightAndBlood}
              onChange={(e) => setWeightAndBlood(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: ৫৮ কেজি, B+' : 'e.g., 58 kg, B+'}
              className={inputClass}
            />
          </Field>


<Field label={lang === 'bn' ? 'গায়ের রঙ' : 'Complexion'}>
  <select
    value={complexion}
    onChange={(e) => setComplexion(e.target.value)}
    className={inputClass}
  >
    <option value="fair">{lang === 'bn' ? 'ফর্সা' : 'Fair'}</option>
    <option value="medium_fair">
      {lang === 'bn' ? 'উজ্জ্বল শ্যামলা' : 'Light / Medium Fair'}
    </option>
    <option value="wheatish">{lang === 'bn' ? 'শ্যামলা' : 'Wheatish'}</option>
    <option value="black">{lang === 'bn' ? 'কালো' : 'Black'}</option>
    <option value="dusky">{lang === 'bn' ? 'গভীর শ্যামলা' : 'Dusky'}</option>
  </select>
</Field>



          <Field label={lang === 'bn' ? 'শারীরিক ও মানসিক অবস্থা' : 'Health Condition'}>
            <input
              type="text"
              maxLength={120}
              value={healthStatus}
              onChange={(e) => setHealthStatus(e.target.value)}
              placeholder={lang === 'bn' ? 'আলহামদুলিল্লাহ সুস্থ' : 'Alhamdulillah healthy'}
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      {/* ৩. লোকেশন (২টা ড্রপডাউন: জেলা ও থানা/উপজেলা + ঐচ্ছিক ইউনিয়ন) */}
      <fieldset className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-[#C59B27]" aria-hidden="true" />
            {lang === 'bn' ? 'ঠিকানা (জেলা ও থানা/উপজেলা)' : 'Location (District & Upazila)'}
          </span>
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={lang === 'bn' ? 'জেলা' : 'District'} required>
            <select
              required
              disabled={loadingLocations || districts.length === 0}
              value={districtId}
              onChange={(e) => handleDistrictSelect(e.target.value)}
              className={inputClass}
            >
              {loadingLocations ? (
                <option value="">{lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}</option>
              ) : districts.length === 0 ? (
                <option value="">{lang === 'bn' ? 'কোনো জেলা নেই' : 'No districts'}</option>
              ) : (
                districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {lang === 'bn' ? d.name_bn : d.name_en || d.name_bn}
                  </option>
                ))
              )}
            </select>
          </Field>

          <Field label={lang === 'bn' ? 'থানা / উপজেলা' : 'Upazila / Thana'} required>
            <select
              required
              disabled={loadingLocations || upazilas.length === 0}
              value={upazilaName}
              onChange={(e) => setUpazilaName(e.target.value)}
              className={inputClass}
            >
              {upazilas.length === 0 ? (
                <option value="">
                  {lang === 'bn' ? 'থানা/উপজেলা নেই' : 'No upazilas'}
                </option>
              ) : (
                upazilas.map((u) => (
                  <option key={u.id} value={u.name_bn}>
                    {lang === 'bn' ? u.name_bn : u.name_en || u.name_bn}
                  </option>
                ))
              )}
            </select>
          </Field>

          <Field
            label={lang === 'bn' ? 'ইউনিয়ন / এলাকা (ঐচ্ছিক)' : 'Union / Area (Optional)'}
          >
            <input
              type="text"
              maxLength={100}
              value={unionArea}
              onChange={(e) => setUnionArea(e.target.value)}
              placeholder={lang === 'bn' ? 'ঐচ্ছিক তথ্য' : 'Optional union or area'}
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'বর্তমান অবস্থান' : 'Current Residence'}>
            <input
              type="text"
              maxLength={140}
              value={presentAddress}
              onChange={(e) => setPresentAddress(e.target.value)}
              placeholder={lang === 'bn' ? 'বর্তমানে কোথায় আছেন' : 'Where currently staying'}
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      {/* ৪. শিক্ষা ও পেশা (৭টি অপশন + other কাস্টম ইনপুট ঘর) */}
      <fieldset className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          {lang === 'bn' ? 'শিক্ষাগত যোগ্যতা ও পেশা' : 'Education & Profession'}
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={lang === 'bn' ? 'শিক্ষার মাধ্যম' : 'Education Medium'}>
            <select
              value={educationMedium}
              onChange={(e) => setEducationMedium(e.target.value)}
              className={inputClass}
            >
              <option value="qawmi_madrasa">
                {lang === 'bn' ? 'কওমি মাদ্রাসা' : 'Qawmi Madrasa'}
              </option>
              <option value="alia_madrasa">
                {lang === 'bn' ? 'আলিয়া মাদ্রাসা' : 'Alia Madrasa'}
              </option>
              <option value="general">
                {lang === 'bn' ? 'জেনারেল (স্কুল/কলেজ/ভার্সিটি)' : 'General Education'}
              </option>
              <option value="madrasa_and_general">
                {lang === 'bn' ? 'মাদ্রাসা ও জেনারেল উভয়' : 'Both Madrasa & General'}
              </option>
            </select>
          </Field>

          <Field label={lang === 'bn' ? 'সর্বোচ্চ শিক্ষাগত যোগ্যতা' : 'Highest Qualification'}>
            <input
              type="text"
              maxLength={160}
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: দাওরায়ে হাদিস / কামিল / অনার্স'
                  : 'e.g., Dawra-e-Hadith / Kamil / Honours'
              }
              className={inputClass}
            />
          </Field>





          <Field label={lang === 'bn' ? 'পেশার ক্যাটাগরি' : 'Profession Category'} required>
            <select
              value={professionCategory}
              onChange={(e) => {
                const next = e.target.value as ProfessionChoice
                setProfessionCategory(next)
                if (next !== 'other') setCustomProfession('')
              }}
              className={inputClass}
            >
              {PROFESSION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {lang === 'bn' ? opt.labelBn : opt.labelEn}
                </option>
              ))}
            </select>
          </Field>

          {professionCategory === 'other' ? (
            <Field label={lang === 'bn' ? 'নিজের মতো পেশা লিখুন' : 'Custom Profession'} required>
              <input
                type="text"
                required
                maxLength={120}
                value={customProfession}
                onChange={(e) => setCustomProfession(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'যেমন: প্রবাসী, ফ্রিল্যান্সার, গৃহিণী...'
                    : 'e.g., Expat, Freelancer, Homemaker...'
                }
                className={inputClass}
              />
            </Field>
          ) : (
            <Field label={lang === 'bn' ? 'পেশার সংক্ষিপ্ত বিবরণ' : 'Profession Details'}>
              <input
                type="text"
                maxLength={140}
                value={professionNote}
                onChange={(e) => setProfessionNote(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'যেমন: ইমাম / শিক্ষক / ব্যবসায়ী / চাকরিজীবী'
                    : 'e.g., Imam, Teacher, Trader, Employee'
                }
                className={inputClass}
              />
            </Field>
          )}

          {gender === 'male' && (
            <Field
              label={lang === 'bn' ? 'মাসিক আয় (ঐচ্ছিক)' : 'Monthly Income (Optional)'}
            >
              <input
                type="text"
                maxLength={80}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'যেমন: ২০,০০০ – ৩০,০০০ টাকা বা আলোচনা সাপেক্ষে'
                    : 'e.g., 20,000 – 30,000 BDT or negotiable'
                }
                className={inputClass}
              />
            </Field>
          )}
        </div>
      </fieldset>

      {/* ৫. পাত্র/পাত্রী অনুযায়ী বদলানো দ্বীনি ও বিয়ে-পরবর্তী ঘর */}
      <fieldset className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          <span className="inline-flex items-center gap-1.5">
            <HeartHandshake className="size-4 text-[#C59B27]" aria-hidden="true" />
            {lang === 'bn'
              ? gender === 'male'
                ? 'পাত্রের দ্বীনি আমল ও বিয়ে সংক্রান্ত মতামত'
                : 'পাত্রীর দ্বীনি আমল ও বিয়ে সংক্রান্ত মতামত'
              : gender === 'male'
                ? 'Groom Ibadah & Marriage Views'
                : 'Bride Ibadah & Marriage Views'}
          </span>
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={lang === 'bn' ? 'মাজহাব ও দ্বীনি মেহনত' : 'Madhhab & Deeni Effort'}>
            <input
              type="text"
              maxLength={140}
              value={madhhabOrManhaj}
              onChange={(e) => setMadhhabOrManhaj(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: হানাফি / দ্বীনি দাওয়াত ও তালিম'
                  : 'e.g., Hanafi / Deeni work'
              }
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'নামাজ ও দ্বীনি আমল' : 'Salah & Daily Ibadah'}>
            <input
              type="text"
              maxLength={180}
              value={prayerHabit}
              onChange={(e) => setPrayerHabit(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'পাঁচ ওয়াক্ত নামাজ ও আমল সম্পর্কে লিখুন'
                  : 'Describe daily prayers and ibadah'
              }
              className={inputClass}
            />
          </Field>
        </div>

        <Field
          label={
            lang === 'bn'
              ? gender === 'male'
                ? 'দাড়ি, পোশাক ও শালীনতা'
                : 'পর্দা, হিজাব/নিকাব ও শালীনতা'
              : gender === 'male'
                ? 'Beard & Modest Dress'
                : 'Hijab / Niqab & Modesty'
          }
        >
          <input
            type="text"
            maxLength={180}
            value={modestyPractice}
            onChange={(e) => setModestyPractice(e.target.value)}
            placeholder={
              lang === 'bn'
                ? gender === 'male'
                  ? 'সুন্নতি দাড়ি, টাখনুর ওপর কাপড় বা পোশাকের শালীনতা'
                  : 'বোরকা, নিকাব বা হিজাব ও পর্দার অবস্থান'
                : gender === 'male'
                  ? 'Beard and modest attire details'
                  : 'Hijab, niqab, and modesty details'
            }
            className={inputClass}
          />
        </Field>

        <Field
          label={
            lang === 'bn'
              ? gender === 'male'
                ? 'বিয়ের পর স্ত্রীকে পর্দা ও পড়াশোনা/কাজে সহযোগিতা'
                : 'বিয়ের পর পড়াশোনা বা পর্দাশীল কাজে মতামত'
              : gender === 'male'
                ? 'Post-Marriage Support for Spouse'
                : 'Post-Marriage Study / Modest Work Plan'
          }
        >
          <input
            type="text"
            maxLength={220}
            value={afterMarriagePlan}
            onChange={(e) => setAfterMarriagePlan(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'বিয়ের পর জীবনযাপন ও সহযোগিতা সম্পর্কে সংক্ষেপে লিখুন'
                : 'Share post-marriage lifestyle and support plans'
            }
            className={inputClass}
          />
        </Field>

        <Field label={lang === 'bn' ? 'দেনমোহর ও বিয়ের আয়োজন নিয়ে ধারণা' : 'Mahr & Wedding Style'}>
          <input
            type="text"
            maxLength={180}
            value={marriageArrangement}
            onChange={(e) => setMarriageArrangement(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'যেমন: শরিয়তসম্মত দেনমোহর ও সহজ সুন্নাহসম্মত আয়োজন'
                : 'e.g., Shariah-compliant mahr and simple sunnah wedding'
            }
            className={inputClass}
          />
        </Field>
      </fieldset>

      {/* ৬. পরিবার (বাবা-মা, ভাই-বোন ও পারিবারিক অবস্থা) */}
      <fieldset className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4 text-[#C59B27]" aria-hidden="true" />
            {lang === 'bn' ? 'পারিবারিক তথ্য (বাবা-মা ও ভাই-বোন)' : 'Family Details (Parents & Siblings)'}
          </span>
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={lang === 'bn' ? 'পিতা ও মাতার তথ্য' : 'Parents Info'}>
            <input
              type="text"
              maxLength={200}
              value={parentsInfo}
              onChange={(e) => setParentsInfo(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'বাবা-মা জীবিত/মৃত ও কী করেন'
                  : 'Parents status and occupation'
              }
              className={inputClass}
            />
          </Field>

          <Field label={lang === 'bn' ? 'ভাই ও বোনের তথ্য' : 'Brothers & Sisters'}>
            <input
              type="text"
              maxLength={220}
              value={siblingsInfo}
              onChange={(e) => setSiblingsInfo(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'কয় ভাই, কয় বোন, বিবাহিত কি না ও কী করেন'
                  : 'Number of brothers/sisters, marital status & work'
              }
              className={inputClass}
            />
          </Field>
        </div>

        <Field label={lang === 'bn' ? 'পারিবারিক অবস্থা ও পরিবেশ' : 'Family Condition & Environment'}>
          <textarea
            rows={2}
            maxLength={400}
            value={familyDetails}
            onChange={(e) => setFamilyDetails(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'পারিবারিক অর্থনৈতিক অবস্থা ও দ্বীনি পরিবেশ কেমন'
                : 'Economic condition and religious environment of family'
            }
            className={inputClass}
          />
        </Field>
      </fieldset>

      {/* ৭. প্রত্যাশা ও অভিভাবকের যোগাযোগ */}
      <fieldset className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 shadow-2xs">
        <legend className="px-2 font-serif text-base font-bold text-[#7A1C24]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-[#C59B27]" aria-hidden="true" />
            {lang === 'bn'
              ? 'প্রত্যাশা ও অভিভাবকের তথ্য'
              : 'Expectations & Guardian Info'}
          </span>
        </legend>

        <Field label={lang === 'bn' ? 'যেমন জীবনসঙ্গী আশা করেন' : 'Expected Partner'}>
          <textarea
            rows={3}
            maxLength={500}
            value={partnerExpectation}
            onChange={(e) => setPartnerExpectation(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'দ্বীনদারিতা, চরিত্র, যোগ্যতা বা বৈশিষ্ট্য সম্পর্কে প্রত্যাশা'
                : 'Expected religious values, character, and traits'
            }
            className={inputClass}
          />
        </Field>

        <Field label={lang === 'bn' ? 'নিজের সম্পর্কে সংক্ষেপে (ঐচ্ছিক)' : 'About Yourself (Optional)'}>
          <textarea
            rows={2}
            maxLength={400}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder={
              lang === 'bn' ? 'সংক্ষিপ্ত পরিচিতি' : 'Brief summary about yourself'
            }
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={lang === 'bn' ? 'অভিভাবকের নাম ও সম্পর্ক' : 'Guardian Name & Relation'}>
            <input
              type="text"
              maxLength={120}
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: পিতা / বড় ভাই' : 'e.g., Father / Elder Brother'}
              className={inputClass}
            />
          </Field>

          <Field
            label={lang === 'bn' ? 'অভিভাবকের মোবাইল নম্বর' : 'Guardian Mobile'}
            required
            hint={
              lang === 'bn'
                ? 'যোগাযোগ ও যাচাইয়ের জন্য ব্যবহৃত হবে।'
                : 'Used for guardian coordination.'
            }
          >
            <input
              type="tel"
              required
              maxLength={20}
              value={guardianPhone}
              onChange={(e) => setGuardianPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="sticky bottom-0 w-full rounded-full bg-[#7A1C24] px-6 py-3.5 text-sm font-bold text-[#FDF8F2] shadow-lg transition hover:bg-[#5E131A] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting
          ? lang === 'bn'
            ? 'জমা হচ্ছে...'
            : 'Submitting...'
          : lang === 'bn'
            ? 'বায়োডাটা জমা দিন'
            : 'Submit Biodata'}
      </button>
    </form>
  )
}