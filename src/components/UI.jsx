import React from 'react'

export function Field({ label, value, onChange, suffix, prefix, hint, type = 'number', step = 'any' }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60">
          {label}
        </span>
        {hint && <span className="text-[10px] text-ink-600/70 dark:text-paper-200/40">{hint}</span>}
      </div>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-600 dark:text-paper-200/50 pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          type={type}
          inputMode={type === 'number' ? 'decimal' : undefined}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`tabular w-full bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700
                      rounded-lg py-3 text-base font-mono text-ink-900 dark:text-paper-50
                      focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent
                      transition-colors
                      ${prefix ? 'pl-7' : 'pl-3'} ${suffix ? 'pr-12' : 'pr-3'}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-600 dark:text-paper-200/50 pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </label>
  )
}

export function Button({ children, onClick, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = 'font-medium tracking-wide transition-all active:scale-[0.98] focus:outline-none rounded-lg'
  const sizes = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-3 text-sm',
    lg: 'px-5 py-3.5 text-base'
  }
  const variants = {
    primary: 'bg-ink-900 dark:bg-accent text-paper-50 dark:text-ink-950 hover:bg-ink-800 dark:hover:bg-accent-dark',
    secondary: 'bg-paper-100 dark:bg-ink-800 text-ink-900 dark:text-paper-50 border border-paper-200 dark:border-ink-700 hover:bg-paper-200 dark:hover:bg-ink-700',
    ghost: 'text-ink-900 dark:text-paper-50 hover:bg-paper-100 dark:hover:bg-ink-800'
  }
  return (
    <button onClick={onClick} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Result({ label, value, highlight = false, mono = true, className = '' }) {
  return (
    <div className={`flex items-baseline justify-between py-2.5 ${className}`}>
      <span className="text-xs uppercase tracking-[0.1em] text-ink-600 dark:text-paper-200/60 font-medium">
        {label}
      </span>
      <span className={`${mono ? 'font-mono tabular' : 'font-display'} ${highlight ? 'text-lg font-semibold text-accent dark:text-accent' : 'text-base text-ink-900 dark:text-paper-50'}`}>
        {value}
      </span>
    </div>
  )
}

export function Section({ title, children, subtitle }) {
  return (
    <div className="space-y-3">
      {title && (
        <div className="flex items-baseline gap-2 pb-1.5 border-b border-paper-200 dark:border-ink-700/50">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-900 dark:text-paper-50">
            {title}
          </h3>
          {subtitle && <span className="text-[10px] text-ink-600 dark:text-paper-200/40">{subtitle}</span>}
        </div>
      )}
      {children}
    </div>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-700/50 rounded-2xl p-5 ${className}`}>
      {children}
    </div>
  )
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 p-1 bg-paper-100 dark:bg-ink-800 rounded-lg overflow-x-auto">
      {tabs.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wider rounded-md whitespace-nowrap transition-all
                      ${active === t.id
                        ? 'bg-paper-50 dark:bg-ink-700 text-ink-900 dark:text-paper-50 shadow-sm'
                        : 'text-ink-600 dark:text-paper-200/50 hover:text-ink-900 dark:hover:text-paper-50'}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60 mb-1.5">
        {label}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700
                   rounded-lg py-3 px-3 text-sm font-medium text-ink-900 dark:text-paper-50
                   focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  )
}
