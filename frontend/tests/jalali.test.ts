import { describe, expect, it } from 'vitest'
import { daysIn, fromJalali, MONTHS, toJalali } from '~/utils/jalali'

describe('Persian dates', () => {
  it('match known days', () => {
    expect(toJalali('2025-03-21T08:00:00Z')).toEqual({ year: 1404, month: 1, day: 1 })
    expect(fromJalali({ year: 1405, month: 10, day: 4 }, '12:30')).toBe('2026-12-25T09:00:00.000Z')
  })
  it('come back unchanged through a leap year', () => {
    for (let month = 1; month <= 12; month++) for (const day of [1, 29]) expect(toJalali(fromJalali({ year: 1403, month, day }))).toEqual({ year: 1403, month, day })
  })
  it('know the length of Esfand', () => {
    expect([daysIn(1403, 12), daysIn(1404, 12)]).toEqual([30, 29])
    expect(MONTHS).toHaveLength(12)
    expect(MONTHS[0]).toBe('فروردین')
  })
})
