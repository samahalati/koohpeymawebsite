/** Persian calendar dates for the panel's date fields. The browser knows the calendar; this only asks it. */
export interface JalaliDate { year: number, month: number, day: number }

const calendar = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'Asia/Tehran' })
const names = new Intl.DateTimeFormat('fa-u-ca-persian', { month: 'long', timeZone: 'Asia/Tehran' })
const DAY = 864e5
/** Tehran has kept this offset all year round since 2022. */
const OFFSET = '+03:30'

export function toJalali(time: number | string): JalaliDate {
  const parts = Object.fromEntries(calendar.formatToParts(new Date(time)).map(({ type, value }) => [type, Number.parseInt(value)]))
  return { year: parts.year!, month: parts.month!, day: parts.day! }
}

/** The moment that a Persian date and a time of day name, as an ISO string. */
export function fromJalali({ year, month, day }: JalaliDate, time = '00:00') {
  // the year starts on the 20th or 21st of March, whichever the calendar calls the first of Farvardin
  const springs = [19, 20, 21, 22].map(march => Date.parse(`${year + 621}-03-${march}T00:00:00${OFFSET}`))
  const start = springs.find(noon => toJalali(noon).month === 1)!
  const before = month <= 7 ? (month - 1) * 31 : 186 + (month - 7) * 30
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return new Date(start + (before + day - 1) * DAY + (hours * 60 + minutes) * 6e4).toISOString()
}

export function daysIn(year: number, month: number) {
  if (month <= 6) return 31
  if (month < 12) return 30
  return toJalali(fromJalali({ year, month: 12, day: 30 })).month === 12 ? 30 : 29
}

export const MONTHS = Array.from({ length: 12 }, (_, i) => names.format(new Date(fromJalali({ year: 1404, month: i + 1, day: 10 }))))
