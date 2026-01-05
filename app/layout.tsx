import './globals.css'
import { Inter } from 'next/font/google'
import { TranslationProvider } from '@/lib/translations'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Green Goal Crop Science',
  description: 'B2B Pesticide Marketplace',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <TranslationProvider>
          {children}
        </TranslationProvider>
      </body>
    </html>
  )
}