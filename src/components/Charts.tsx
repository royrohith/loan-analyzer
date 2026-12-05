import { useMemo } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Analysis } from '../lib/engine'
import type { Row } from '../lib/types'
import { compact } from '../lib/format'

function yearly(rows: Row[]) {
  const map = new Map<number, { year: number; balance: number; interest: number; principal: number }>()
  for (const r of rows) {
    const e = map.get(r.year) ?? { year: r.year, balance: 0, interest: 0, principal: 0 }
    e.balance = r.closing
    e.interest += r.interest
    e.principal += r.payment - r.interest + r.prepay
    map.set(r.year, e)
  }
  return [...map.values()]
}

export function Charts({ a, hasAddons }: { a: Analysis; hasAddons: boolean }) {
  const data = useMemo(() => {
    const s = yearly(a.scenario.rows)
    const b = yearly(a.baseline.rows)
    const years = [...new Set([...s.map((x) => x.year), ...b.map((x) => x.year)])].sort()
    return years.map((y) => ({
      year: y,
      scenario: s.find((x) => x.year === y)?.balance ?? 0,
      baseline: b.find((x) => x.year === y)?.balance ?? 0,
      interest: Math.round(s.find((x) => x.year === y)?.interest ?? 0),
      principal: Math.round(s.find((x) => x.year === y)?.principal ?? 0),
    }))
  }, [a])
  if (a.scenario.neverCloses && data.length > 60) data.length = 60
  const axis = { stroke: '#94a3b8', fontSize: 11 }
  const tip = { contentStyle: { borderRadius: 8, fontSize: 12 }, formatter: (v: number) => compact(v) }
  return (
    <section className="card space-y-6">
      <div>
        <h2 className="mb-2 font-semibold">Balance over time</h2>
        <div className="h-64" data-testid="balance-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b855" />
              <XAxis dataKey="year" {...axis} />
              <YAxis tickFormatter={compact} width={70} {...axis} />
              <Tooltip {...tip} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {hasAddons && <Area type="monotone" dataKey="baseline" name="Baseline (no add-ons)" stroke="#94a3b8" fill="#94a3b822" animationDuration={700} />}
              <Area type="monotone" dataKey="scenario" name={hasAddons ? 'With add-ons' : 'Balance'} stroke="#4f46e5" fill="#4f46e544" animationDuration={700} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div>
        <h2 className="mb-2 font-semibold">Interest vs principal paid each year</h2>
        <div className="h-64" data-testid="split-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b855" />
              <XAxis dataKey="year" {...axis} />
              <YAxis tickFormatter={compact} width={70} {...axis} />
              <Tooltip {...tip} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="principal" name="Principal" stackId="a" fill="#4f46e5" animationDuration={700} />
              <Bar dataKey="interest" name="Interest" stackId="a" fill="#f59e0b" animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}
