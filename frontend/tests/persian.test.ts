import { describe, expect, it } from 'vitest'
import { formatCount, formatNumber, formatWait, normalize, toMobile, toPersian } from '~/utils/persian'

describe('toMobile', () => {
  it.each(['09121234567', '۰۹۱۲۱۲۳۴۵۶۷', '٠٩١٢١٢٣٤٥٦٧', '+98 912 123 4567', '00989121234567', '9121234567'])('reads %s', (input) => {
    expect(toMobile(input)).toBe('09121234567')
  })
  it.each(['', '0912123456', '02112345678', 'سلام'])('refuses "%s"', (input) => {
    expect(toMobile(input)).toBeNull()
  })
})

it('treats Arabic and Persian letters as the same', () => {
  expect(normalize('كفش  كوهنوردي ')).toBe('کفش کوهنوردی')
})

it('writes numbers in Persian', () => {
  expect(formatNumber(5_310_000)).toBe('۵٬۳۱۰٬۰۰۰')
  expect(formatCount(7, 2)).toBe('۰۷')
})

describe('formatWait', () => {
  it('counts hours on the first day and whole days after it', () => {
    const now = Date.parse('2026-12-26T12:00:00Z'), ago = (hours: number) => new Date(now - hours * 36e5).toISOString()
    expect(formatWait(ago(0.5), now)).toBe('تازه رسیده')
    expect(formatWait(ago(23.5), now)).toBe('۲۳ ساعت')
    expect(formatWait(ago(49), now)).toBe('۲ روز')
  })
})

describe('toPersian', () => {
  it('turns Arabic letters and every digit into Persian ones, one for one', () => {
    const typed = 'كوله پشتي 65 ليتر، ٤٠٪'
    expect(toPersian(typed)).toBe('کوله پشتی ۶۵ لیتر، ۴۰٪')
    expect(toPersian(typed)).toHaveLength(typed.length)
  })
  it('leaves words with Latin letters alone', () => {
    expect(toPersian('قمقمه A4 در example.com/2024')).toBe('قمقمه A4 در example.com/2024')
  })
})
