const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const rupees = (n: number) => (Number.isFinite(n) ? (n < 0 ? '-' : '') + '₹' + inr.format(Math.abs(Math.round(n))) : '—')

/** Compact: ₹1.38 Cr, ₹65.0 L, ₹4,500 */
export function compact(n: number): string {
  if (!Number.isFinite(n)) return '—'
  const a = Math.abs(n)
  const s = n < 0 ? '-' : ''
  if (a >= 1e7) return `${s}₹${(a / 1e7).toFixed(2)} Cr`
  if (a >= 1e5) return `${s}₹${(a / 1e5).toFixed(2)} L`
  return rupees(n)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const monthName = (m: number) => MONTHS[m % 12]

export function duration(months: number): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  return `${y}y ${m}m`
}
