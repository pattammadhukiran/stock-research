const inGroup = (n: number, digits: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: digits })

/** Format a number using its unit. Unknown units fall back to Indian grouping plus the unit text. */
export function formatValue(value: number | null | undefined, unit?: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'n/a'
  const u = (unit ?? '').trim()
  switch (u) {
    case 'INR crore':
      return `${inGroup(value, 2)} cr`
    case 'INR':
      return `INR ${inGroup(value, 2)}`
    case '%':
      return `${inGroup(value, Math.abs(value) < 10 ? 2 : 1)}%`
    case 'x':
      return `${inGroup(value, 1)}x`
    case 'INR/tonne':
      return `INR ${inGroup(value, 0)}/t`
    case 'tonnes':
      return value >= 100000 ? `${inGroup(value / 100000, 2)} lakh t` : `${inGroup(value, 0)} t`
    case '':
      return inGroup(value, 2)
    default:
      return `${inGroup(value, 2)} ${u}`
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-12-24" -> "24 Dec 2026". Leaves other strings as they are. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return iso
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`
}

/** Only http(s) links are allowed out of report JSON. */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

export function signed(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined) return 'n/a'
  return `${n > 0 ? '+' : ''}${n.toFixed(digits)}%`
}
