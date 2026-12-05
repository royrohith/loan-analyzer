import { describe, expect, it } from 'vitest'
import { closedFormMonths, costs, emi, simulate, noAddons, analyse } from './engine'
import { defaultInputs } from './defaults'
import type { Inputs } from './types'

const withLoan = (loan: number, rate: number, pay: number): Inputs => {
  const i = defaultInputs()
  i.landCents = 0
  i.houseCost = loan
  i.houseLtv = 100
  i.bufferPct = 0
  i.rate = rate
  i.people = [{ ...i.people[0], maxEmi: pay }, { ...i.people[1], maxEmi: 0 }, { ...i.people[2], maxEmi: 0 }]
  return i
}

describe('emi matches bank calculators (within Rs 1)', () => {
  it('50L @ 8.5% 20y = 43,391', () => expect(Math.abs(emi(5000000, 8.5, 20) - 43391)).toBeLessThanOrEqual(1))
  it('1Cr @ 9% 15y = 1,01,427', () => expect(Math.abs(emi(10000000, 9, 15) - 101427)).toBeLessThanOrEqual(1))
  it('30L @ 7.5% 10y = 35,610', () => expect(Math.abs(emi(3000000, 7.5, 10) - 35610)).toBeLessThanOrEqual(1))
})

describe('simulation', () => {
  it('pays off in tenure when paying the exact EMI', () => {
    const L = 5000000
    const i = withLoan(L, 8.5, emi(L, 8.5, 20))
    const s = simulate(i, { addons: noAddons(i.addons) })
    expect(s.months).toBe(240)
    expect(s.neverCloses).toBe(false)
    expect(s.totalInterest).toBeCloseTo(emi(L, 8.5, 20) * 240 - L, -1)
  })
  it('matches closed form n = -ln(1 - rL/P)/ln(1+r)', () => {
    const i = withLoan(6000000, 9, 70000)
    const s = simulate(i, { addons: noAddons(i.addons) })
    expect(s.months).toBe(Math.ceil(closedFormMonths(6000000, 9, 70000)))
  })
  it('flags a loan that never closes (P <= r*L)', () => {
    const i = withLoan(10000000, 9, 70000) // monthly interest 75,000
    expect(simulate(i, { addons: noAddons(i.addons) }).neverCloses).toBe(true)
  })
  it('prepayment, step-up and OD all save interest', () => {
    const i = withLoan(6000000, 9, 60000)
    i.addons.prepay.on = i.addons.stepUp.on = i.addons.od.on = true
    const a = analyse(i)
    expect(a.savings).toHaveLength(3)
    a.savings.forEach((s) => expect(s.interest).toBeGreaterThan(0))
    expect(a.scenario.months).toBeLessThan(a.baseline.months)
  })
  it('family gift reduces principal; loan adds a second schedule', () => {
    const i = withLoan(6000000, 9, 60000)
    i.addons.family = { on: true, amount: 1000000, month: 0, kind: 'gift', repayYears: 5, repayRate: 0 }
    const gift = simulate(i)
    i.addons.family.kind = 'loan'
    const loan = simulate(i)
    expect(gift.family).toBeNull()
    expect(loan.family?.monthly).toBeCloseTo(1000000 / 60, 0)
    expect(gift.months).toBeLessThan(simulate(i, { addons: noAddons(i.addons) }).months)
  })
})

describe('costs', () => {
  it('splits land and house loans separately', () => {
    const c = costs(defaultInputs())
    expect(c.land).toBe(6000000)
    expect(c.landLoan).toBe(3600000)
    expect(c.houseLoan).toBe(5200000)
    expect(c.loan).toBe(8800000)
    expect(c.total).toBeCloseTo(6000000 + 6500000 + 420000 + 60000 + 1250000, 0)
  })
})
