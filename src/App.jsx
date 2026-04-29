import React, { useState, useEffect } from 'react'
import TVM from './calculators/TVM'
import CashFlow from './calculators/CashFlow'
import Bond from './calculators/Bond'
import Depreciation from './calculators/Depreciation'
import Statistics from './calculators/Statistics'
import MoreTools from './calculators/MoreTools'
import Advanced from './calculators/Advanced'
import Amortization from './calculators/Amortization'

const CALCULATORS = [
  { id: 'tvm', label: 'TVM', sub: 'Time Value of Money', component: TVM, level: 'I' },
  { id: 'cf', label: 'Cash Flow', sub: 'NPV · IRR · MIRR', component: CashFlow, level: 'I' },
  { id: 'bond', label: 'Bond', sub: 'Price · YTM · Duration', component: Bond, level: 'I/II' },
  { id: 'amort', label: 'Amortization', sub: 'Loan schedule', component: Amortization, level: 'I' },
  { id: 'depr', label: 'Depreciation', sub: 'SL · DDB · SYD', component: Depreciation, level: 'I' },
  { id: 'stat', label: 'Statistics', sub: 'Descriptive · Regression', component: Statistics, level: 'I' },
  { id: 'more', label: 'More Tools', sub: 'ICONV · BEP · Date · FX', component: MoreTools, level: 'I' },
  { id: 'adv', label: 'Advanced', sub: 'BSM · CAPM · WACC · Perf', component: Advanced, level: 'II/III' }
]

export default function App() {
  const [active, setActive] = useState('tvm')
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return localStorage.getItem('theme') || 'dark'
  })
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
    localStorage.setItem('theme', theme)
    // Update theme-color meta
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a0a0a' : '#fafaf7')
  }, [theme])

  const Active = CALCULATORS.find(c => c.id === active)?.component || TVM
  const activeMeta = CALCULATORS.find(c => c.id === active)

  return (
    <div className="min-h-screen w-full bg-paper-50 dark:bg-ink-950 text-ink-900 dark:text-paper-50 transition-colors"
         style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-paper-50/85 dark:bg-ink-950/85 backdrop-blur-xl border-b border-paper-200 dark:border-ink-800"
              style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex items-center justify-between px-5 py-3.5">
          <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-ink-900 dark:bg-accent flex items-center justify-center">
              <span className="font-display text-base font-semibold text-paper-50 dark:text-ink-950">C</span>
            </div>
            <div className="text-left">
              <div className="font-display text-base font-semibold leading-none">{activeMeta?.label}</div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-ink-600 dark:text-paper-200/50 mt-0.5">
                Level {activeMeta?.level}
              </div>
            </div>
            <svg className={`w-3.5 h-3.5 ml-1 transition-transform ${menuOpen ? 'rotate-180' : ''}`} viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 rounded-lg bg-paper-100 dark:bg-ink-800 flex items-center justify-center text-ink-600 dark:text-paper-200/70 hover:text-ink-900 dark:hover:text-paper-50"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="3" fill="currentColor"/>
                <path d="M8 1V2M8 14V15M15 8H14M2 8H1M13 3L12 4M4 12L3 13M13 13L12 12M4 4L3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <path d="M13 9.5C12.4 9.8 11.7 10 11 10C8.2 10 6 7.8 6 5C6 4.3 6.2 3.6 6.5 3C4.5 3.7 3 5.7 3 8C3 10.8 5.2 13 8 13C10.3 13 12.3 11.5 13 9.5Z" fill="currentColor"/>
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Menu drawer */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 bg-ink-950/40 backdrop-blur-sm z-20" onClick={() => setMenuOpen(false)} />
          <div className="fixed left-0 right-0 z-30 bg-paper-50 dark:bg-ink-900 border-b border-paper-200 dark:border-ink-700 shadow-2xl fade-in"
               style={{ top: 'calc(env(safe-area-inset-top) + 56px)' }}>
            <div className="p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-ink-600 dark:text-paper-200/50 mb-3 px-1 font-semibold">
                Calculators
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {CALCULATORS.map(c => (
                  <button
                    key={c.id}
                    onClick={() => { setActive(c.id); setMenuOpen(false) }}
                    className={`flex items-center justify-between px-3 py-3 rounded-lg text-left transition-colors
                                ${active === c.id
                                  ? 'bg-ink-900 dark:bg-accent/15 text-paper-50 dark:text-accent'
                                  : 'hover:bg-paper-100 dark:hover:bg-ink-800'}`}
                  >
                    <div>
                      <div className="font-display text-base font-semibold leading-tight">{c.label}</div>
                      <div className="text-[11px] mt-0.5 opacity-70">{c.sub}</div>
                    </div>
                    <span className={`text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded
                                      ${active === c.id ? 'bg-paper-50/15 dark:bg-accent/20' : 'bg-paper-200 dark:bg-ink-700'}`}>
                      {c.level}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Main content */}
      <main className="px-4 py-5 pb-10 max-w-2xl mx-auto">
        <Active />

        <footer className="mt-10 pt-6 border-t border-paper-200 dark:border-ink-800/50 text-center">
          <div className="font-display text-xs text-ink-600 dark:text-paper-200/40 italic">
            Precision in finance. Discipline in practice.
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-ink-600/60 dark:text-paper-200/30 mt-2">
            CFA Calculator · v1.0
          </div>
        </footer>
      </main>
    </div>
  )
}
