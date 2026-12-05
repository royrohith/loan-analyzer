import { useEffect, useState } from 'react'
import type { Inputs } from './types'
import { normalise } from './share'

export interface Saved { id: string; name: string; inputs: Inputs; savedAt: number }
const KEY = 'hlp-scenarios'

function load(): Saved[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return raw.map((s: Saved) => ({ ...s, inputs: normalise(s.inputs) }))
  } catch {
    return []
  }
}

export function useScenarios() {
  const [list, setList] = useState<Saved[]>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* ignore */ }
  }, [list])
  const add = (name: string, inputs: Inputs) =>
    setList((l) => [...l, { id: Math.random().toString(36).slice(2), name, inputs: JSON.parse(JSON.stringify(inputs)), savedAt: Date.now() }])
  const remove = (id: string) => setList((l) => l.filter((s) => s.id !== id))
  return { list, add, remove }
}
