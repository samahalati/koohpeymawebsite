import { describe, expect, it } from 'vitest'
import { formatCount, formatNumber, normalize, toMobile } from '~/utils/persian'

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
