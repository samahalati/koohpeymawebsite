const DIGITS = /[۰-۹٠-٩]/g

export function normalize(text: string) {
  return text
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(DIGITS, digit => String(digit.charCodeAt(0) & 0xF))
    .replace(/\s+/g, ' ').trim()
}

const PERSIAN = '۰۱۲۳۴۵۶۷۸۹'

/** For codes and phone numbers, where every digit stays in its place. */
export const formatDigits = (text: string) => text.replace(/\d/g, digit => PERSIAN[Number(digit)]!)

/**
 * Text as it is shown and stored: Persian letters and Persian digits, one for one, so the cursor stays where it was.
 * A word with Latin letters (an address on the web, «A4») keeps its own digits. `to_persian` on the server does the same.
 */
export function toPersian(text: string) {
  return text
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[٠-٩]/g, digit => PERSIAN[digit.charCodeAt(0) & 0xF]!)
    .replace(/\S+/g, word => (/[a-z@]/i.test(word) ? word : formatDigits(word)))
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

const clock = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tehran' })
const shortDates = new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'Asia/Tehran' })
const weekdays = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', timeZone: 'Asia/Tehran' })
const UNITS = [[1e9, 'میلیارد'], [1e6, 'میلیون'], [1e3, 'هزار']] as const

export const formatShortDate = (time: string | number) => shortDates.format(new Date(time))
export const formatWeekday = (time: string | number) => weekdays.format(new Date(time))

/** «امروز، ۱۴:۲۰» while it is recent, the date after that. */
export function formatMoment(iso: string, now = Date.now()) {
  const day = formatDate(iso), time = clock.format(new Date(iso))
  if (day === formatDate(new Date(now).toISOString())) return `امروز، ${time}`
  if (day === formatDate(new Date(now - 864e5).toISOString())) return `دیروز، ${time}`
  return `${formatShortDate(iso)}، ${time}`
}

/** How long something has been waiting: «۳ روز», or hours within the first day. */
export function formatWait(iso: string, now = Date.now()) {
  const hours = Math.floor((now - Date.parse(iso)) / 36e5)
  if (hours < 1) return 'تازه رسیده'
  return hours < 24 ? `${formatNumber(hours)} ساعت` : `${formatNumber(Math.floor(hours / 24))} روز`
}

/** A large amount in words that can be taken in at a glance: ۷۷۸٫۷ میلیون. */
export function formatShort(value: number) {
  const [size, name] = UNITS.find(([least]) => Math.abs(value) >= least) ?? [1, '']
  return `${formatNumber(value / size)} ${name}`.trim()
}
