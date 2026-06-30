import { useState, useRef, useEffect } from 'react'
import { Info } from 'lucide-react'

// Accent color maps so Tailwind keeps the classes at build time.
export const ACCENTS = {
  emerald: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500',
    bgSoft: 'bg-emerald-500/10',
    ring: 'ring-emerald-500/30',
    border: 'border-emerald-500/30',
    grad: 'from-emerald-500 to-teal-400',
  },
  sky: {
    text: 'text-sky-400',
    bg: 'bg-sky-500',
    bgSoft: 'bg-sky-500/10',
    ring: 'ring-sky-500/30',
    border: 'border-sky-500/30',
    grad: 'from-sky-500 to-cyan-400',
  },
  violet: {
    text: 'text-violet-400',
    bg: 'bg-violet-500',
    bgSoft: 'bg-violet-500/10',
    ring: 'ring-violet-500/30',
    border: 'border-violet-500/30',
    grad: 'from-violet-500 to-fuchsia-400',
  },
  amber: {
    text: 'text-amber-400',
    bg: 'bg-amber-500',
    bgSoft: 'bg-amber-500/10',
    ring: 'ring-amber-500/30',
    border: 'border-amber-500/30',
    grad: 'from-amber-500 to-orange-400',
  },
  rose: {
    text: 'text-rose-400',
    bg: 'bg-rose-500',
    bgSoft: 'bg-rose-500/10',
    ring: 'ring-rose-500/30',
    border: 'border-rose-500/30',
    grad: 'from-rose-500 to-pink-400',
  },
  teal: {
    text: 'text-teal-400',
    bg: 'bg-teal-500',
    bgSoft: 'bg-teal-500/10',
    ring: 'ring-teal-500/30',
    border: 'border-teal-500/30',
    grad: 'from-teal-500 to-emerald-400',
  },
}

export function Card({ className = '', children }) {
  return (
    <div
      className={`rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm shadow-xl shadow-black/20 ${className}`}
    >
      {children}
    </div>
  )
}

// A small "?" info bubble that reveals a science note on hover/tap.
export function InfoTip({ text, label }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <span ref={ref} className="relative inline-flex">
      <button
        type="button"
        aria-label={label || 'More info'}
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="text-slate-500 hover:text-emerald-400 transition-colors"
      >
        <Info size={14} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 bottom-full z-30 mb-2 w-56 -translate-x-1/2 rounded-xl border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs leading-relaxed text-slate-300 shadow-2xl animate-scale-in"
        >
          {text}
        </span>
      )}
    </span>
  )
}

// Animated progress bar with a value/goal label.
export function MacroBar({ label, value, goal, unit, color = 'emerald', tip }) {
  const pct = Math.min(100, goal > 0 ? (value / goal) * 100 : 0)
  const accent = ACCENTS[color] || ACCENTS.emerald
  const over = value > goal
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 font-medium text-slate-300">
          {label}
          {tip && <InfoTip text={tip} label={`${label} info`} />}
        </span>
        <span className="tabular-nums text-slate-400">
          <span className={over ? 'text-amber-400' : accent.text}>
            {Math.round(value)}
          </span>
          <span className="text-slate-500"> / {goal}{unit}</span>
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${accent.grad} transition-all duration-500 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
