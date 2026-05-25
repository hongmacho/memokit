import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: 'Memokit - Markdown Notes & Tags',
  description: 'A simple markdown memo app with tag management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <head>
        <meta name="theme-color" content="#4f46e5" />
      </head>
      <body className="bg-gray-50">
        <div className="min-h-screen flex flex-col">
          <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
              <h1 className="text-2xl font-bold text-indigo-600">Memokit</h1>
              <nav className="hidden sm:flex gap-6">
                <Link href="/" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
                <Link href="/notes" className="text-gray-600 hover:text-gray-900">Notes</Link>
                <Link href="/tags" className="text-gray-600 hover:text-gray-900">Tags</Link>
              </nav>
            </div>
          </header>

          <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
            {children}
          </main>

          <footer className="bg-white border-t border-gray-200 mt-12">
            <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
              <p>Memokit v0.1.0</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
