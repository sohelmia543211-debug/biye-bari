import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Hind_Siliguri, Tiro_Bangla } from 'next/font/google'
import { LanguageProvider } from '@/lib/i18n'
import './globals.css'

const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind',
})

const tiro = Tiro_Bangla({
  subsets: ['bengali', 'latin'],
  weight: '400',
  variable: '--font-tiro',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://biyebari.live'),
  title: 'বিয়ে বাড়ি | Biye Bari — মুসলিম পরিবারকেন্দ্রিক জীবনসঙ্গী প্ল্যাটফর্ম',
  description:
    'কলেজ, মাদ্রাসা বা যেকোনো পেশার মুসলিম পাত্র-পাত্রীর বায়োডাটা। ছবি ছাড়া, শালীনতা ও অভিভাবকের মাধ্যমে হালাল যোগাযোগ।',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  themeColor: '#1f5f5b',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bn" className={`${hind.variable} ${tiro.variable} bg-background`}>
      <body className="font-sans antialiased bg-[#faf9f6] text-foreground selection:bg-[#1f5f5b]/15 selection:text-[#1f5f5b]">
        <LanguageProvider>{children}</LanguageProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}