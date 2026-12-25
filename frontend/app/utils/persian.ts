const DIGITS = /[۰-۹٠-٩]/g

export function normalize(text: string) {
  return text
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(DIGITS, digit => String(digit.charCodeAt(0) & 0xF))
    .replace(/\s+/g, ' ').trim()
}

/** Any usual spelling of an Iranian mobile number as 09xxxxxxxxx, or null. */
export function toMobile(input: string) {
  const digits = normalize(input).replace(/\D/g, '').replace(/^(?:0098|98)?0?(?=9\d{9}$)/, '0')
  return /^09\d{9}$/.test(digits) ? digits : null
}

const numbers = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })
const plain = new Intl.NumberFormat('fa-IR', { useGrouping: false })
const dates = new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tehran' })

export const formatNumber = (value: number) => numbers.format(value)
export const formatCount = (value: number, digits = 1) => plain.format(value).padStart(digits, '۰')
export const formatDate = (iso: string) => dates.format(new Date(iso))
