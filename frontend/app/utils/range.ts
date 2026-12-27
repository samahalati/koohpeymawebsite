import { formatNumber } from './persian'

/** The two ends of a filter that goes from one amount to another; an end that is left out does not limit anything. */
export interface Span { from?: number, to?: number }

/** Whole steps around the real prices, so both ends of the line are round amounts. */
export const roundEnds = (lowest: number, highest: number, step: number) =>
  ({ min: Math.floor(lowest / step) * step, max: Math.max(Math.ceil(highest / step), Math.floor(lowest / step) + 1) * step })

/** Move one end to `value`. The ends never meet or cross, so something can always be between them. */
export function moveEnd(end: 'from' | 'to', value: number, span: Required<Span>, step: number): Required<Span> {
  return end === 'from' ? { ...span, from: Math.min(value, span.to - step) } : { ...span, to: Math.max(value, span.from + step) }
}

/** An amount in as few words as fit on a button. */
export const inMillions = (toman: number) => formatNumber(toman / 1_000_000)
