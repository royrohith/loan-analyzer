import type { Addons, Inputs } from './types'

export const defaultAddons = (): Addons => ({
  prepay: { on: false, amount: 200000, startMonth: 12, yearly: true, endMonth: 0, growthPct: 0 },
  stepUp: { on: false, pct: 5 },
  family: { on: false, amount: 1000000, month: 0, kind: 'gift', repayYears: 5, repayRate: 0 },
  od: { on: false, avgBalance: 300000, premium: 0.25, fromMonth: 1, toMonth: 0 },
})

// Neutral placeholder numbers only. Real numbers live in the browser / share links.
export const defaultInputs = (): Inputs => {
  const now = new Date()
  return {
    landCents: 15,
    landPerCent: 400000,
    houseCost: 6500000,
    stampPct: 7,
    regPct: 1,
    bufferPct: 10,
    landLtv: 60,
    houseLtv: 80,
    rate: 8.5,
    tenureYears: 20,
    startYear: now.getFullYear(),
    startMonth: (now.getMonth() + 3) % 12,
    rateStress: 0,
    people: [
      { name: 'Person A', income: 120000, existingEmi: 20000, maxEmi: 30000, cash: 1500000, ownership: 33.34 },
      { name: 'Person B', income: 100000, existingEmi: 0, maxEmi: 25000, cash: 1000000, ownership: 33.33 },
      { name: 'Person C', income: 100000, existingEmi: 0, maxEmi: 25000, cash: 1000000, ownership: 33.33 },
    ],
    addons: defaultAddons(),
  }
}
