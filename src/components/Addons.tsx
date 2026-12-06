import type { Addons, Inputs } from '../lib/types'
import { NumField, Toggle } from './Field'

interface Props { inputs: Inputs; set: (fn: (i: Inputs) => Inputs) => void }

export function AddonsPanel({ inputs: i, set }: Props) {
  const a = i.addons
  const up = <K extends keyof Addons>(k: K, f: Partial<Addons[K]>) =>
    set((s) => ({ ...s, addons: { ...s.addons, [k]: { ...s.addons[k], ...f } } }))
  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Add-ons <span className="text-xs font-normal text-slate-500">(each is a toggle, off by default)</span></h2>

      <div className="space-y-2">
        <Toggle on={a.prepay.on} onChange={(v) => up('prepay', { on: v })} label="Prepayment" />
        {a.prepay.on && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField label="Lump sum (₹)" value={a.prepay.amount} onChange={(v) => up('prepay', { amount: v })} money />
            <NumField label="In month # (of loan)" value={a.prepay.startMonth} onChange={(v) => up('prepay', { startMonth: v })} />
            <label className="flex items-end gap-2 pb-2 text-xs"><input type="checkbox" className="accent-indigo-600" checked={a.prepay.yearly} onChange={(e) => up('prepay', { yearly: e.target.checked })} /> Repeat every year</label>
            {a.prepay.yearly && (
              <>
                <NumField label="Last month # (0 = until loan ends)" value={a.prepay.endMonth} onChange={(v) => up('prepay', { endMonth: v })} />
                <NumField label="Yearly increase in amount" value={a.prepay.growthPct} onChange={(v) => up('prepay', { growthPct: v })} step={0.5} suffix="%" />
              </>
            )}
          </div>
        )}
        <p className="text-xs text-slate-500">Floating-rate home loans to individuals carry no prepayment charge for loans sanctioned or renewed from 1 Jan 2026 (RBI).</p>
      </div>

      <div className="space-y-2">
        <Toggle on={a.stepUp.on} onChange={(v) => up('stepUp', { on: v })} label="EMI step-up every April" />
        {a.stepUp.on && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField label="Step-up per year" value={a.stepUp.pct} onChange={(v) => up('stepUp', { pct: v })} step={0.5} suffix="%" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Toggle on={a.family.on} onChange={(v) => up('family', { on: v })} label="Family help" />
        {a.family.on && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField label="Amount (₹)" value={a.family.amount} onChange={(v) => up('family', { amount: v })} money />
            <NumField label="In month # (0 = before first EMI)" value={a.family.month} onChange={(v) => up('family', { month: v })} />
            <label className="block text-xs text-slate-600 dark:text-slate-300">
              <span className="mb-0.5 block">Type</span>
              <select className="inp" value={a.family.kind} onChange={(e) => up('family', { kind: e.target.value as 'gift' | 'loan' })}>
                <option value="gift">Gift (no repayment)</option>
                <option value="loan">Loan to repay</option>
              </select>
            </label>
            {a.family.kind === 'loan' && (
              <>
                <NumField label="Repay over (years)" value={a.family.repayYears} onChange={(v) => up('family', { repayYears: v })} />
                <NumField label="Family loan rate" value={a.family.repayRate} onChange={(v) => up('family', { repayRate: v })} step={0.5} suffix="%" />
              </>
            )}
          </div>
        )}
        <p className="text-xs text-slate-500">A gift and a loan look the same in the first month but not in year 3. Decide which it is before the money moves.</p>
      </div>

      <div className="space-y-2">
        <Toggle on={a.od.on} onChange={(v) => up('od', { on: v })} label="OD-linked home loan (SBI MaxGain style)" />
        {a.od.on && <p className="text-xs text-slate-500">Interest is saved only while money is parked. The saving stays after you withdraw, but the rate premium is paid for the whole loan.</p>}
        {a.od.on && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField label="Average balance parked (₹)" value={a.od.avgBalance} onChange={(v) => up('od', { avgBalance: v })} money />
            <NumField label="Rate premium (whole loan life)" value={a.od.premium} onChange={(v) => up('od', { premium: v })} step={0.05} suffix="%" />
            <NumField label="Parked from month #" value={a.od.fromMonth} onChange={(v) => up('od', { fromMonth: v })} />
            <NumField label="Withdrawn after month # (0 = never)" value={a.od.toMonth} onChange={(v) => up('od', { toMonth: v })} hint="60 = parked for 5 years, withdrawn in year 6" />
          </div>
        )}
      </div>
    </section>
  )
}
