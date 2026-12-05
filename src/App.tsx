import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { AddonsPanel } from './components/Addons'
import { Charts } from './components/Charts'
import { Ownership } from './components/Ownership'
import { Scenarios } from './components/Compare'
import { PeopleInputs, PropertyInputs } from './components/Inputs'
import { Results } from './components/Results'
import { Stress } from './components/Stress'
import { analyse } from './lib/engine'
import { useScenarios } from './lib/scenarios'
import { inputsFromUrl } from './lib/share'
import { usePersistedInputs } from './lib/store'
import type { Inputs } from './lib/types'

export default function App() {
  const [inputs, setInputs] = usePersistedInputs()
  const sc = useScenarios()
  const a = useMemo(() => analyse(inputs), [inputs])
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggleDark = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try { localStorage.setItem('hlp-theme', next ? 'dark' : 'light') } catch { /* ignore */ }
  }
  const hasAddons = Object.values(inputs.addons).some((x) => x.on)
  const set = (fn: (i: Inputs) => Inputs) => setInputs(fn)

  // Opening a share link loads it, and keeps a copy under Saved scenarios.
  useEffect(() => {
    const fromLink = inputsFromUrl(location.hash)
    if (fromLink) {
      setInputs(fromLink)
      sc.add(`Opened link ${new Date().toLocaleString()}`, fromLink)
      history.replaceState(null, '', location.pathname)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <motion.div className="mx-auto max-w-5xl space-y-4 p-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <header>
        <div className="flex items-start justify-between gap-2">
          <h1 className="text-2xl font-bold">Shared Home Loan Planner</h1>
          <button className="btn shrink-0" onClick={toggleDark} aria-pressed={dark}>{dark ? 'Light mode' : 'Dark mode'}</button>
        </div>
        <p className="text-sm text-slate-500">
          If each of us pays X a month, when are we debt-free, how much interest do we pay, and what does each of us own? A discussion tool, not financial advice.
          Numbers stay in your browser and in share links; nothing is sent to a server.
        </p>
      </header>
      <Results a={a} inputs={inputs} />
      <Charts a={a} hasAddons={hasAddons} />
      <Ownership a={a} inputs={inputs} set={set} />
      <PropertyInputs inputs={inputs} set={set} />
      <PeopleInputs inputs={inputs} set={set} />
      <AddonsPanel inputs={inputs} set={set} />
      <Stress a={a} inputs={inputs} set={set} />
      <Scenarios inputs={inputs} list={sc.list} add={sc.add} remove={sc.remove} load={(i) => setInputs(i)} />
    </motion.div>
  )
}
