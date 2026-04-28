import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MirrorTest - India-First AI Bias Auditing Platform',
  description: 'Comprehensive fairness auditing for AI systems with Indian context — caste, geography, religion, and more. DPDP 2023 compliant.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        {/* Navigation */}
        <nav className="nav-glass sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              {/* Logo */}
              <a href="/" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105"
                     style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                  <span className="text-white font-black text-lg">M</span>
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-primary-900 tracking-tight leading-none">
                    MirrorTest
                  </h1>
                  <p className="text-[11px] font-medium text-slate-500 leading-none mt-0.5">
                    AI Bias Auditing Platform
                  </p>
                </div>
              </a>

              {/* Nav Links */}
              <div className="hidden md:flex items-center gap-1">
                <a href="/" className="nav-link text-slate-600 hover:text-primary-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                  Dashboard
                </a>
                <a href="/audit" className="nav-link text-slate-600 hover:text-primary-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                  Audit Results
                </a>
                <a href="/reports" className="nav-link text-slate-600 hover:text-primary-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                  Reports
                </a>
                <a href="/scorecard" className="nav-link text-slate-600 hover:text-primary-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                  Scorecard
                </a>
                <a href="/complaints"
                   className="ml-2 px-5 py-2 rounded-xl text-sm font-bold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
                   style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                  File Complaint
                </a>
              </div>

              {/* Mobile Menu Button */}
              <button className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors" id="mobile-menu-btn">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="footer-gradient mt-20 text-white">
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                     style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                  <span className="text-white font-black text-sm">M</span>
                </div>
                <div>
                  <p className="font-bold text-white/90">MirrorTest</p>
                  <p className="text-xs text-white/50">India&apos;s AI Fairness Initiative</p>
                </div>
              </div>
              <div className="text-center md:text-right">
                <p className="text-sm text-white/60">© 2026 MirrorTest</p>
                <p className="text-xs text-white/40 mt-1">Built for transparency, accountability, and justice</p>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
