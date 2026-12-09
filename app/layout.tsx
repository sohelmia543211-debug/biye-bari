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
  title: 'বিয়ে বাড়ি | Biye Bari — সকল ধর্মের বিশ্বস্ত ঘটকালি',
  description:
    'মুসলিম, হিন্দু, খ্রিস্টান, বৌদ্ধ — সবার জন্য পাত্র-পাত্রীর বায়োডাটা। ধর্ম, জেলা ও বয়স অনুযায়ী বাছাই করুন এবং নিজের বায়োডাটা যোগ করুন।',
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
      <body className="font-sans antialiased">
        <LanguageProvider>{children}</LanguageProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
