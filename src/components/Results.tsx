import type { Analysis } from '../lib/engine'
import type { Inputs } from '../lib/types'
import { compact, duration, monthName, rupees } from '../lib/format'
import { Counter } from './Counter'

function Stat({ label, value, sub, bad, num, fmt }: { label: string; value: string; sub?: string; bad?: boolean; num?: number; fmt?: (n: number) => string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-xl font-semibold ${bad ? 'text-red-600' : ''}`}>{num !== undefined && fmt ? <Counter value={num} format={fmt} /> : value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  )
}

export function Results({ a, inputs: i }: { a: Analysis; inputs: Inputs }) {
  const s = a.scenario
  const gap = a.costs.gap
  const never = s.neverCloses
  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Results</h2>
      {never && (
        <div role="alert" className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
          The combined EMI of {rupees(a.P)} does not cover the monthly interest, so this loan never closes. Raise the EMI or lower the loan.
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total loan" value={compact(a.costs.loan)} num={a.costs.loan} fmt={compact} sub={`Cost ${compact(a.costs.total)}`} />
        <Stat label="Combined EMI" value={rupees(a.P)} num={a.P} fmt={rupees} sub={`Bank EMI for ${i.tenureYears}y: ${rupees(a.bankEmi)}`} bad={a.P < a.bankEmi} />
        <Stat
          label="Debt-free"
          value={never ? 'Never' : `${monthName(s.payoffMonth)} ${s.payoffYear}`}
          sub={never ? undefined : duration(s.months)}
          bad={never}
        />
        <Stat label="Total interest" value={never ? '—' : compact(s.totalInterest + (s.family?.interest ?? 0))} num={never ? undefined : s.totalInterest + (s.family?.interest ?? 0)} fmt={compact} sub={never ? undefined : `Total paid ${compact(s.totalEmiPaid + s.totalPrepaid)}`} />
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold">Upfront cash</h3>
        <p className="text-sm">
          Needed {rupees(a.costs.cashNeeded)} · you bring {rupees(a.costs.cashBrought)} ·{' '}
          {gap > 0 ? (
            <b className="text-red-600">short by {rupees(gap)}</b>
          ) : (
            <b className="text-emerald-600">surplus {rupees(-gap)}</b>
          )}
        </p>
        {gap <= 0 && a.emergencyMonths < 6 && (
          <p className="mt-1 text-sm text-amber-600">
            Leftover cash covers only {Math.max(a.emergencyMonths, 0).toFixed(1)} months of combined EMI. Keep 6 months as an emergency fund.
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold">Bank check (all EMIs ÷ net income, flag above 50%)</h3>
        <ul className="grid gap-2 sm:grid-cols-3">
          {a.bank.map((b, k) => (
            <li key={k} className={`rounded-md border p-2 text-sm ${b.flag ? 'border-red-400 bg-red-50 dark:bg-red-950' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="font-medium">{b.name}</div>
              <div>{Number.isFinite(b.ratio) ? (b.ratio * 100).toFixed(0) : '—'}% of income {b.flag && <b className="text-red-600">· above 50%</b>}</div>
              <div className="text-xs text-slate-500">Home EMI {rupees(b.homeEmi)} ({(b.share * 100).toFixed(0)}% of total)</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
