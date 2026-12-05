import LZ from 'lz-string'
import { defaultAddons, defaultInputs } from './defaults'
import type { Inputs } from './types'

/** Merge untrusted/partial data over defaults so old links keep working. */
export function normalise(raw: any): Inputs {
  const d = defaultInputs()
  if (!raw || typeof raw !== 'object') return d
  const a = raw.addons ?? {}
  const da = defaultAddons()
  return {
    ...d,
    ...raw,
    people: d.people.map((p, k) => ({ ...p, ...(raw.people?.[k] ?? {}) })),
    addons: {
      prepay: { ...da.prepay, ...a.prepay },
      stepUp: { ...da.stepUp, ...a.stepUp },
      family: { ...da.family, ...a.family },
      od: { ...da.od, ...a.od },
    },
  }
}

export const encodeInputs = (i: Inputs) => LZ.compressToEncodedURIComponent(JSON.stringify(i))

export function decodeInputs(s: string): Inputs | null {
  try {
    const json = LZ.decompressFromEncodedURIComponent(s)
    return json ? normalise(JSON.parse(json)) : null
  } catch {
    return null
  }
}

/** Link whose scenario lives in the #fragment, which browsers never send to any server. */
export const shareUrl = (i: Inputs) => `${location.origin}${location.pathname}#s=${encodeInputs(i)}`

export function inputsFromUrl(url: string): Inputs | null {
  const m = url.match(/[#&]s=([^&\s]+)/)
  return m ? decodeInputs(m[1]) : null
}
