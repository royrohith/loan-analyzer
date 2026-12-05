import { motion } from 'framer-motion'
import type { Analysis } from '../lib/engine'
import { compact } from '../lib/format'
import type { Inputs } from '../lib/types'

export function Ownership({ a, inputs, set }: { a: Analysis; inputs: Inputs; set: (fn: (i: Inputs) => Inputs) => void }) {
  const ownTotal = a.ownership[0]?.ownTotal ?? 0
  const off = Math.abs(ownTotal - 100) > 0.05
  const useProportional = () =>
    set((s) => ({ ...s, people: s.people.map((p, k) => ({ ...p, ownership: Math.round(a.ownership[k].contribPct * 100) / 100 })) }))
  const useEqual = () =>
    set((s) => ({ ...s, people: s.people.map((p, k) => ({ ...p, ownership: k === 0 ? 33.34 : 33.33 })) }))
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Contribution vs ownership</h2>
      <p className="text-xs text-slate-500">
        Contribution = upfront cash + each person's share of all EMIs and prepayments over the life of the loan. Family gifts are left out because they are not owned by the three of you. Agree the written split early, not in year 7.
      </p>
      {off && <p role="alert" className="text-sm text-red-600">Ownership shares add up to {ownTotal.toFixed(2)}%, not 100%.</p>}
      <div className="space-y-3">
        {a.ownership.map((o, k) => (
          <div key={k} className="text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-medium">{o.name}</span>
              <span className="text-slate-500">paid {compact(o.contribution)}</span>
            </div>
            {([['Contribution', o.contribPct, 'bg-indigo-500'], ['Agreement', o.ownPct, 'bg-emerald-500']] as const).map(([label, pct, color]) => (
              <div key={label} className="mt-1 flex items-center gap-2">
                <span className="w-24 text-xs text-slate-500">{label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded bg-slate-200 dark:bg-slate-700">
                  <motion.div className={`h-full ${color}`} initial={false} animate={{ width: `${Math.min(pct, 100)}%` }} transition={{ duration: 0.5 }} />
                </div>
                <span className="w-14 text-right text-xs">{pct.toFixed(1)}%</span>
              </div>
            ))}
            {Math.abs(o.diff) >= 2 && (
              <p className="mt-1 text-xs text-amber-600">
                Pays {Math.abs(o.diff).toFixed(1)} points {o.diff > 0 ? 'more' : 'less'} than the share in the agreement.
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={useEqual}>Set equal thirds</button>
        <button className="btn" onClick={useProportional}>Set in proportion to contribution</button>
      </div>
      {inputs.addons.family.on && inputs.addons.family.kind === 'gift' && <p className="text-xs text-slate-500">Family gift of {compact(inputs.addons.family.amount)} is excluded from contributions.</p>}
    </section>
  )
}
