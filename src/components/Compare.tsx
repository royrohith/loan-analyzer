import { useState } from 'react'
import { analyse } from '../lib/engine'
import { compact, monthName, rupees } from '../lib/format'
import { inputsFromUrl, shareUrl } from '../lib/share'
import type { Saved } from '../lib/scenarios'
import type { Inputs } from '../lib/types'

interface Props {
  inputs: Inputs
  list: Saved[]
  add: (name: string, i: Inputs) => void
  remove: (id: string) => void
  load: (i: Inputs) => void
}

export function Scenarios({ inputs, list, add, remove, load }: Props) {
  const [name, setName] = useState('')
  const [pasted, setPasted] = useState('')
  const [msg, setMsg] = useState('')
  const [picked, setPicked] = useState<string[]>([])

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]))

  const share = async () => {
    const url = shareUrl(inputs)
    history.replaceState(null, '', url.slice(location.origin.length))
    try { await navigator.clipboard.writeText(url); setMsg('Link copied. Anyone with it sees these numbers.') } catch { setMsg('Link is in the address bar. Copy it from there.') }
  }
  const importLink = () => {
    const i = inputsFromUrl(pasted)
    if (!i) return setMsg('That does not look like a planner link.')
    add(`Imported ${new Date().toLocaleDateString()}`, i)
    load(i)
    setPasted('')
    setMsg('Link loaded and saved as a scenario.')
  }

  const cols = [{ id: 'current', name: 'Current (unsaved)', inputs }, ...list.filter((s) => picked.includes(s.id))].slice(0, 4)
  const rows = cols.map((c) => ({ c, a: analyse(c.inputs) }))

  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Scenarios, sharing and compare</h2>
      <div className="flex flex-wrap items-center gap-2">
        <input className="inp max-w-xs" placeholder="Name, e.g. Baseline 20y" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary" disabled={!name.trim()} onClick={() => { add(name.trim(), inputs); setName(''); setMsg('Saved in this browser.') }}>Save scenario</button>
        <button className="btn" onClick={share}>Share link</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input className="inp max-w-md" placeholder="Paste a planner link here" value={pasted} onChange={(e) => setPasted(e.target.value)} />
        <button className="btn" onClick={importLink} disabled={!pasted.trim()}>Open link</button>
      </div>
      {msg && <p role="status" className="text-sm text-emerald-600">{msg}</p>}

      {list.length === 0 ? (
        <p className="text-sm text-slate-500">No saved scenarios yet. Saved scenarios stay in this browser only.</p>
      ) : (
        <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
          {list.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-2 py-1.5">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-indigo-600" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} disabled={!picked.includes(s.id) && picked.length >= 3} />
                <span className="font-medium">{s.name}</span>
              </label>
              <span className="text-xs text-slate-500">{new Date(s.savedAt).toLocaleString()}</span>
              <span className="ml-auto flex gap-1">
                <button className="btn" onClick={() => load(s.inputs)}>Load</button>
                <button className="btn" onClick={() => remove(s.id)} aria-label={`Delete ${s.name}`}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-500">Tick up to 3 saved scenarios to compare them with the current numbers.</p>

      {picked.length > 0 && (
        <div className="overflow-x-auto" data-testid="compare">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="py-1 pr-3 font-medium text-slate-500">Metric</th>
                {rows.map(({ c }) => <th key={c.id} className="py-1 pr-3">{c.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {([
                ['Loan', (a) => compact(a.costs.loan)],
                ['Rate (with stress)', (_a, c) => `${(c.inputs.rate + c.inputs.rateStress).toFixed(2)}%`],
                ['Combined EMI', (a) => rupees(a.P)],
                ['Debt-free', (a) => (a.scenario.neverCloses ? 'Never' : `${monthName(a.scenario.payoffMonth)} ${a.scenario.payoffYear}`)],
                ['Total interest', (a) => (a.scenario.neverCloses ? '—' : compact(a.scenario.totalInterest + (a.scenario.family?.interest ?? 0)))],
                ['Cash gap', (a) => (a.costs.gap > 0 ? `short ${compact(a.costs.gap)}` : `surplus ${compact(-a.costs.gap)}`)],
                ['Highest bank ratio', (a) => `${(Math.max(...a.bank.map((b) => b.ratio)) * 100).toFixed(0)}%`],
              ] as [string, (a: ReturnType<typeof analyse>, c: { inputs: Inputs }) => string][]).map(([label, f]) => (
                <tr key={label} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-1 pr-3 text-slate-500">{label}</td>
                  {rows.map(({ c, a }) => <td key={c.id} className="py-1 pr-3">{f(a, c)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
