export interface Person {
  name: string
  income: number // net monthly
  existingEmi: number
  maxEmi: number // max home-loan EMI they will pay
  cash: number // upfront cash they bring
  ownership: number // % written in the agreement
}

export interface Addons {
  prepay: { on: boolean; amount: number; startMonth: number; yearly: boolean; endMonth: number; growthPct: number } // endMonth 0 = no end
  stepUp: { on: boolean; pct: number }
  family: {
    on: boolean
    amount: number
    month: number // 0 = before first EMI
    kind: 'gift' | 'loan'
    repayYears: number
    repayRate: number
  }
  od: { on: boolean; avgBalance: number; premium: number; fromMonth: number; toMonth: number } // toMonth 0 = until loan closes
}

export interface Inputs {
  landCents: number
  landPerCent: number
  houseCost: number
  stampPct: number // on land value
  regPct: number // on land value
  bufferPct: number // on land + house
  landLtv: number
  houseLtv: number
  rate: number
  tenureYears: number
  startYear: number
  startMonth: number // 0-11, month of first EMI
  rateStress: number // extra % added to rate for all calculations
  people: Person[]
  addons: Addons
}

export interface Row {
  m: number
  year: number
  monthOfYear: number
  opening: number
  interest: number
  payment: number
  prepay: number
  closing: number
}

export interface SimResult {
  loan: number
  months: number
  neverCloses: boolean
  totalInterest: number
  totalEmiPaid: number
  totalPrepaid: number
  payoffYear: number
  payoffMonth: number
  rows: Row[]
  family: { monthly: number; months: number; interest: number; amount: number } | null
}
