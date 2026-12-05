import { useEffect, useState } from 'react'
import { defaultInputs } from './defaults'
import type { Inputs } from './types'

const KEY = 'hlp-current'

export function loadInputs(): Inputs {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...defaultInputs(), ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return defaultInputs()
}

export function usePersistedInputs() {
  const [inputs, setInputs] = useState<Inputs>(loadInputs)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(inputs)) } catch { /* ignore */ }
  }, [inputs])
  return [inputs, setInputs] as const
}
