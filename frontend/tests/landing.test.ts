import { describe, expect, it } from 'vitest'
import { homeOf, landingOf } from '~/utils/landing'

const customer = { phone: '09120000000', full_name: 'رها', is_staff: false }, staff = { ...customer, is_staff: true }

describe('after signing in', () => {
  it('leads each to their own page', () => {
    expect([null, customer, staff].map(homeOf)).toEqual(['/login', '/account', '/panel'])
    expect(landingOf(staff, '/account')).toBe('/panel')
  })
  it('goes back to where they were sent from', () => {
    expect(landingOf(customer, '/checkout')).toBe('/checkout')
    expect(landingOf(staff, '/panel/orders?status=paid')).toBe('/panel/orders?status=paid')
  })
  it('never leads a customer to the panel', () => {
    for (const from of ['/panel', '/panel/orders', '/panel?x=1']) expect(landingOf(customer, from)).toBe('/account')
  })
  it('never leaves this site', () => {
    for (const from of ['', '//other.site', '/\\other.site', 'https://other.site']) expect(landingOf(customer, from)).toBe('/account')
  })
})
