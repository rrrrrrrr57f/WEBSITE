import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Dashboard Data Produksi',
  description: 'Input data produksi dan visualisasi hasil produksi secara cepat dan konsisten.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-dvh bg-[#f4f6f9] font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  )
}
