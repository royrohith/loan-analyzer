import type { Inputs, Person } from '../lib/types'
import { costs } from '../lib/engine'
import { rupees } from '../lib/format'
import { NumField } from './Field'

interface Props {
  inputs: Inputs
  set: (fn: (i: Inputs) => Inputs) => void
}

export function PropertyInputs({ inputs: i, set }: Props) {
  const c = costs(i)
  const u = (k: keyof Inputs) => (v: number) => set((s) => ({ ...s, [k]: v }))
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Property</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <NumField label="Land (cents)" value={i.landCents} onChange={u('landCents')} />
        <NumField label="Land price per cent (₹)" value={i.landPerCent} onChange={u('landPerCent')} money />
        <NumField label="House construction (₹)" value={i.houseCost} onChange={u('houseCost')} money />
        <NumField label="Stamp duty % (land)" value={i.stampPct} onChange={u('stampPct')} step={0.1} suffix="%" />
        <NumField label="Registration % (land)" value={i.regPct} onChange={u('regPct')} step={0.1} suffix="%" />
        <NumField label="Buffer %" value={i.bufferPct} onChange={u('bufferPct')} step={1} suffix="%" />
      </div>
      <p className="text-xs text-slate-500">
        Land {rupees(c.land)} + house {rupees(c.house)} + duties {rupees(c.stamp + c.reg)} + buffer {rupees(c.buffer)} ={' '}
        <b>{rupees(c.total)}</b>
      </p>

      <h2 className="pt-2 font-semibold">Loan</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <NumField label="Land loan-to-value" value={i.landLtv} onChange={u('landLtv')} suffix="%" hint={`Land loan ${rupees(c.landLoan)}`} />
        <NumField label="Construction loan-to-value" value={i.houseLtv} onChange={u('houseLtv')} suffix="%" hint={`House loan ${rupees(c.houseLoan)}`} />
        <NumField label="Interest rate" value={i.rate} onChange={u('rate')} step={0.05} suffix="%" />
        <NumField label="Tenure (years)" value={i.tenureYears} onChange={u('tenureYears')} suffix="y" />
        <NumField label="First EMI year" value={i.startYear} onChange={u('startYear')} />
        <label className="block text-xs text-slate-600 dark:text-slate-300">
          <span className="mb-0.5 block">First EMI month</span>
          <select className="inp" value={i.startMonth} onChange={(e) => u('startMonth')(Number(e.target.value))}>
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, k) => (
              <option key={m} value={k}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-xs text-slate-500">Total loan: <b>{rupees(c.loan)}</b>. Banks lend less against plots than houses, and tax benefits start only after construction is complete.</p>
    </section>
  )
}

export function PeopleInputs({ inputs: i, set }: Props) {
  const up = (k: number, f: Partial<Person>) =>
    set((s) => ({ ...s, people: s.people.map((p, n) => (n === k ? { ...p, ...f } : p)) }))
  return (
    <section className="card">
      <h2 className="mb-3 font-semibold">People</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {i.people.map((p, k) => (
          <div key={k} className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <input className="inp font-medium" value={p.name} onChange={(e) => up(k, { name: e.target.value })} aria-label={`Person ${k + 1} name`} />
            <NumField label="Net monthly income (₹)" value={p.income} onChange={(v) => up(k, { income: v })} money />
            <NumField label="Existing EMIs (₹/mo)" value={p.existingEmi} onChange={(v) => up(k, { existingEmi: v })} money hint="Car, bike, other loans" />
            <NumField label="Max home-loan EMI (₹/mo)" value={p.maxEmi} onChange={(v) => up(k, { maxEmi: v })} money />
            <NumField label="Upfront cash brought (₹)" value={p.cash} onChange={(v) => up(k, { cash: v })} money />
            <NumField label="Ownership in agreement" value={p.ownership} onChange={(v) => up(k, { ownership: v })} step={0.01} suffix="%" />
          </div>
        ))}
      </div>
    </section>
  )
}
