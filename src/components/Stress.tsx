import type { Analysis } from '../lib/engine'
import type { Inputs } from '../lib/types'
import { compact, monthName, rupees } from '../lib/format'
import { NumField } from './Field'

interface Props { a: Analysis; inputs: Inputs; set: (fn: (i: Inputs) => Inputs) => void }

export function Stress({ a, inputs: i, set }: Props) {
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Baseline vs scenario</h2>
      {a.savings.length === 0 ? (
        <p className="text-sm text-slate-500">Turn on an add-on to see how many years and how much interest it saves.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="py-1">Add-on (alone)</th><th>Years saved</th><th>Interest saved</th></tr></thead>
          <tbody>
            {a.savings.map((s) => (
              <tr key={s.key} className="border-b border-slate-100 dark:border-slate-800"><td className="py-1">{s.label}</td><td>{s.years.toFixed(1)}</td><td>{compact(s.interest)}</td></tr>
            ))}
            <tr className="font-semibold">
              <td className="py-1">All on together</td>
              <td>{((a.baseline.months - a.scenario.months) / 12).toFixed(1)}</td>
              <td>{compact(a.baseline.totalInterest - a.scenario.totalInterest - (a.scenario.family?.interest ?? 0))}</td>
            </tr>
          </tbody>
        </table>
      )}

      <h2 className="pt-2 font-semibold">Rate stress test</h2>
      <p className="text-xs text-slate-500">Floating rates will move over 15 to 20 years. Plan at your quoted rate plus 1%.</p>
      <div className="max-w-xs">
        <NumField label="Apply extra rate to everything above" value={i.rateStress} onChange={(v) => set((s) => ({ ...s, rateStress: v }))} step={0.25} suffix="%" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="py-1">Rate</th><th>Bank EMI for tenure</th><th>Debt-free with your EMI</th><th>Total interest</th></tr></thead>
          <tbody>
            {a.stress.map((r) => (
              <tr key={r.extra} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-1">{(i.rate + i.rateStress + r.extra).toFixed(2)}% {r.extra > 0 && <span className="text-slate-500">(+{r.extra}%)</span>}</td>
                <td>{rupees(r.emiForTenure)}{r.emiForTenure > a.P && <b className="ml-1 text-red-600">above your EMI</b>}</td>
                <td className={r.sim.neverCloses ? 'font-semibold text-red-600' : ''}>{r.sim.neverCloses ? 'Never' : `${monthName(r.sim.payoffMonth)} ${r.sim.payoffYear}`}</td>
                <td>{r.sim.neverCloses ? '—' : compact(r.sim.totalInterest)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
