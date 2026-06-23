import type { Metadata } from 'next'
import { Space_Grotesk, Outfit } from 'next/font/google'
import { SessionProvider } from '@/components/layout/SessionProvider'
import Script from 'next/script'
import './globals.css'

const fontSans = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
})

const fontHeading = Outfit({
  subsets: ['latin'],
  variable: '--font-heading',
})

export const metadata: Metadata = {
  title: 'FitCheck - Your Ultimate Virtual Wardrobe',
  description: 'Organize your closet, try on outfits virtually, and get AI styling advice.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontHeading.variable} scroll-smooth dark`}>
      <head>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </head>
      <body className="bg-zinc-950 font-sans text-zinc-50 antialiased min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white">
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  )
}
