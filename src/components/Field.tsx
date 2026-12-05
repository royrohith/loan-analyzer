import type { ReactNode } from 'react'
import { compact } from '../lib/format'

interface Props {
  label: string
  value: number
  onChange: (v: number) => void
  step?: number
  suffix?: string
  money?: boolean
  hint?: ReactNode
}

export function NumField({ label, value, onChange, step = 1, suffix, money, hint }: Props) {
  return (
    <label className="block text-xs text-slate-600 dark:text-slate-300">
      <span className="mb-0.5 block">{label}</span>
      <div className="flex items-center gap-1">
        <input
          className="inp"
          type="number"
          inputMode="decimal"
          step={step}
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
        />
        {suffix && <span className="text-slate-500">{suffix}</span>}
      </div>
      {money && <span className="text-[11px] text-slate-500">{compact(value)}</span>}
      {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
    </label>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
      <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={on} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}
