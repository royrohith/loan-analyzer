import type { Addons, Inputs, Row, SimResult } from './types'

const MAX_MONTHS = 1200

export const monthlyRate = (annualPct: number) => annualPct / 100 / 12

/** Standard bank EMI for loan L over `years` at annual % rate. */
export function emi(L: number, annualPct: number, years: number): number {
  const n = Math.round(years * 12)
  if (L <= 0 || n <= 0) return 0
  const r = monthlyRate(annualPct)
  if (r === 0) return L / n
  const f = Math.pow(1 + r, n)
  return (L * r * f) / (f - 1)
}

/** Closed form months to pay off L with fixed payment P. Infinity if P <= r*L. */
export function closedFormMonths(L: number, annualPct: number, P: number): number {
  const r = monthlyRate(annualPct)
  if (L <= 0) return 0
  if (r === 0) return P > 0 ? L / P : Infinity
  if (P <= r * L) return Infinity
  return -Math.log(1 - (r * L) / P) / Math.log(1 + r)
}

export function costs(i: Inputs) {
  const land = i.landCents * i.landPerCent
  const house = i.houseCost
  const stamp = (land * i.stampPct) / 100
  const reg = (land * i.regPct) / 100
  const buffer = ((land + house) * i.bufferPct) / 100
  const total = land + house + stamp + reg + buffer
  const landLoan = (land * i.landLtv) / 100
  const houseLoan = (house * i.houseLtv) / 100
  const loan = Math.min(landLoan + houseLoan, total)
  const cashNeeded = total - loan
  const cashBrought = i.people.reduce((s, p) => s + p.cash, 0)
  return { land, house, stamp, reg, buffer, total, landLoan, houseLoan, loan, cashNeeded, cashBrought, gap: cashNeeded - cashBrought }
}

export const combinedEmi = (i: Inputs) => i.people.reduce((s, p) => s + p.maxEmi, 0)

export const noAddons = (a: Addons): Addons => ({
  prepay: { ...a.prepay, on: false },
  stepUp: { ...a.stepUp, on: false },
  family: { ...a.family, on: false },
  od: { ...a.od, on: false },
})

/** Month-by-month loop. Lumps in month N are applied after that month's EMI; month 0 = before first EMI. */
export function simulate(i: Inputs, opts: { addons?: Addons; rateExtra?: number } = {}): SimResult {
  const a = opts.addons ?? i.addons
  const c = costs(i)
  let B = c.loan
  const P0 = combinedEmi(i)
  const rateAnnual = i.rate + i.rateStress + (opts.rateExtra ?? 0) + (a.od.on ? a.od.premium : 0)
  const r = monthlyRate(rateAnnual)

  let family: SimResult['family'] = null
  if (a.family.on && a.family.amount > 0) {
    const amt = Math.min(a.family.amount, B)
    if (a.family.month === 0) B -= amt
    if (a.family.kind === 'loan') {
      const monthly = emi(amt, a.family.repayRate, a.family.repayYears)
      const months = Math.round(a.family.repayYears * 12)
      family = { monthly, months, interest: monthly * months - amt, amount: amt }
    }
  }

  const rows: Row[] = []
  let pay = P0
  let totalInterest = 0
  let totalEmiPaid = 0
  let totalPrepaid = a.family.on && a.family.month === 0 ? Math.min(a.family.amount, c.loan) : 0
  let m = 0
  while (B > 0.5 && m < MAX_MONTHS) {
    m++
    const moy = (i.startMonth + m - 1) % 12
    const year = i.startYear + Math.floor((i.startMonth + m - 1) / 12)
    if (a.stepUp.on && m > 1 && moy === 3) pay *= 1 + a.stepUp.pct / 100
    const opening = B
    const odActive = a.od.on && m >= a.od.fromMonth && (a.od.toMonth === 0 || m <= a.od.toMonth)
    const odBal = odActive ? Math.min(a.od.avgBalance, B) : 0
    const interest = Math.max(0, B - odBal) * r
    const pmt = Math.min(pay, B + interest)
    B = B + interest - pmt
    totalInterest += interest
    totalEmiPaid += pmt
    let prepay = 0
    if (B > 0.5) {
      if (a.prepay.on && a.prepay.amount > 0) {
        const p = a.prepay
        const inWindow = p.endMonth === 0 || m <= p.endMonth
        const hit = p.yearly ? m >= p.startMonth && (m - p.startMonth) % 12 === 0 && inWindow : m === p.startMonth
        if (hit) {
          const k = p.yearly ? (m - p.startMonth) / 12 : 0
          prepay += p.amount * Math.pow(1 + p.growthPct / 100, k)
        }
      }
      if (a.family.on && a.family.month === m) prepay += a.family.amount
      prepay = Math.min(prepay, B)
      B -= prepay
      totalPrepaid += prepay
    }
    rows.push({ m, year, monthOfYear: moy, opening, interest, payment: pmt, prepay, closing: Math.max(B, 0) })
  }
  const neverCloses = B > 0.5
  const last = rows[rows.length - 1]
  return {
    loan: c.loan,
    months: m,
    neverCloses,
    totalInterest,
    totalEmiPaid,
    totalPrepaid,
    payoffYear: last?.year ?? i.startYear,
    payoffMonth: last?.monthOfYear ?? i.startMonth,
    rows,
    family,
  }
}

export function bankCheck(i: Inputs) {
  const P = combinedEmi(i)
  return i.people.map((p) => {
    const share = P > 0 ? p.maxEmi / P : 0
    const homeEmi = p.maxEmi
    const ratio = p.income > 0 ? (p.existingEmi + homeEmi) / p.income : Infinity
    return { name: p.name, homeEmi, share, ratio, flag: ratio > 0.5 }
  })
}

export function ownershipView(i: Inputs, sim: SimResult) {
  const P = combinedEmi(i)
  const shared = sim.totalEmiPaid + sim.totalPrepaid - (i.addons.family.on && i.addons.family.month === 0 ? Math.min(i.addons.family.amount, sim.loan) : 0)
  const famRepay = sim.family ? sim.family.monthly * sim.family.months : 0
  const familyLump = i.addons.family.on && i.addons.family.kind === 'gift' ? i.addons.family.amount : 0
  const rawContribs = i.people.map((p) => {
    const share = P > 0 ? p.maxEmi / P : 1 / i.people.length
    return p.cash + share * (shared - (i.addons.family.on && i.addons.family.kind === 'gift' ? familyLump : 0) + famRepay)
  })
  const total = rawContribs.reduce((s, v) => s + v, 0)
  const ownTotal = i.people.reduce((s, p) => s + p.ownership, 0)
  return i.people.map((p, k) => ({
    name: p.name,
    contribution: rawContribs[k],
    contribPct: total > 0 ? (rawContribs[k] / total) * 100 : 0,
    ownPct: p.ownership,
    ownTotal,
    diff: (total > 0 ? (rawContribs[k] / total) * 100 : 0) - p.ownership,
  }))
}

export interface Analysis {
  costs: ReturnType<typeof costs>
  P: number
  bankEmi: number
  scenario: SimResult
  baseline: SimResult
  savings: { key: string; label: string; years: number; interest: number }[]
  stress: { extra: number; emiForTenure: number; sim: SimResult }[]
  bank: ReturnType<typeof bankCheck>
  ownership: ReturnType<typeof ownershipView>
  emergencyMonths: number
  neverCloses: boolean
}

export function analyse(i: Inputs): Analysis {
  const c = costs(i)
  const P = combinedEmi(i)
  const none = noAddons(i.addons)
  const baseline = simulate(i, { addons: none })
  const scenario = simulate(i)
  const rateNow = i.rate + i.rateStress
  const savings = (['prepay', 'stepUp', 'family', 'od'] as const)
    .filter((k) => i.addons[k].on)
    .map((k) => {
      const only = simulate(i, { addons: { ...none, [k]: i.addons[k] } })
      const famInt = only.family?.interest ?? 0
      return {
        key: k,
        label: { prepay: 'Prepayment', stepUp: 'EMI step-up', family: 'Family help', od: 'OD account' }[k],
        years: (baseline.months - only.months) / 12,
        interest: baseline.totalInterest - (only.totalInterest + famInt),
      }
    })
  const stress = [0, 1, 2].map((extra) => ({
    extra,
    emiForTenure: emi(c.loan, rateNow + extra, i.tenureYears),
    sim: simulate(i, { addons: none, rateExtra: extra }),
  }))
  const surplus = c.cashBrought - c.cashNeeded
  return {
    costs: c,
    P,
    bankEmi: emi(c.loan, rateNow, i.tenureYears),
    scenario,
    baseline,
    savings,
    stress,
    bank: bankCheck(i),
    ownership: ownershipView(i, scenario),
    emergencyMonths: P > 0 ? surplus / P : 0,
    neverCloses: scenario.neverCloses || baseline.neverCloses,
  }
}
