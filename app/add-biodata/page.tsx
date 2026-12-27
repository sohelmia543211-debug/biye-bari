'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { supabase } from '@/lib/supabase'
import { AddBiodataForm } from '@/components/add-biodata-form'

export default function AddBiodataPage() {
  const { lang } = useLang()
  const router = useRouter()
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    let active = true

    async function verifyUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!active) return

      const currentUser = session?.user ?? null
      if (!currentUser) {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!active) return

        if (!user) {
          router.replace('/login?next=/add-biodata')
          return
        }
      }

      setAuthorized(true)
      setCheckingAuth(false)
    }

    verifyUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return

      if (!session?.user) {
        setAuthorized(false)
        router.replace('/login?next=/add-biodata')
      } else {
        setAuthorized(true)
        setCheckingAuth(false)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [router])

  if (checkingAuth || !authorized) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FDF8F2] px-4 text-[#7A1C24]">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#D4AF37]/45 bg-white px-5 py-3.5 text-sm font-semibold shadow-2xs">
          <Loader2 className="size-4 animate-spin text-[#C59B27]" aria-hidden="true" />
          <span>
            {lang === 'bn' ? 'অ্যাকাউন্ট যাচাই করা হচ্ছে...' : 'Checking authentication...'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#FDF8F2] text-[#2A1418]">
      <header className="sticky top-0 z-30 border-b border-[#D4AF37]/35 bg-[#FDF8F2]/95 backdrop-blur">
        <div className="h-1 w-full bg-gradient-to-r from-[#7A1C24] via-[#D4AF37] to-[#7A1C24]" />
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7A1C24] transition hover:bg-[#7A1C24]/5 sm:text-sm"
          >
            <ArrowLeft className="size-4 text-[#C59B27]" aria-hidden="true" />
            <span>{lang === 'bn' ? 'হোমে ফিরে যান' : 'Back to Home'}</span>
          </Link>

          <h1 className="font-serif text-base font-bold text-[#7A1C24] sm:text-xl">
            {lang === 'bn' ? 'নতুন বায়োডাটা যোগ করুন' : 'Add New Biodata'}
          </h1>

          <Link
            href="/my-biodata"
            className="rounded-full border border-[#D4AF37]/45 bg-white px-3 py-1.5 text-xs font-semibold text-[#4A262D] transition hover:border-[#7A1C24]/40 sm:text-sm"
          >
            {lang === 'bn' ? 'আমার বায়োডাটা' : 'My Biodata'}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
        <div className="rounded-3xl border border-[#D4AF37]/40 bg-[#FDF8F2] p-3 sm:p-6">
          <AddBiodataForm onDone={() => router.replace('/my-biodata')} />
        </div>
      </main>
    </div>
  )
}