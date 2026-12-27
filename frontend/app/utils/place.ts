/** Where a reader is on a page: a part of it, how far into that part, and at which height of the window. */
export interface Place { part: Element, share: number, at: number }

/** Just under the header, where the eye is. */
const EYE = 110

const holds = (part: Element, y: number) => {
  const { top, bottom } = part.getBoundingClientRect()
  return top <= y && bottom > y
}
const isSticky = (part: Element) => getComputedStyle(part).position === 'sticky'

/** The smallest part of the page at the reader's eye. The walk is one part: what sticks inside it says nothing about the place. */
export function findPlace(root: Element): Place | undefined {
  if (!holds(root, EYE)) return
  let part = root, at = EYE
  for (let next: Element | undefined = root; next; next = [...part.children].find(child => holds(child, EYE))) {
    if (isSticky(next)) {
      at = 0
      break
    }
    part = next
  }
  const { top, height } = part.getBoundingClientRect()
  return { part, share: (at - top) / height, at }
}

/** How far to scroll so that the reader is at the same place again. */
export function wayBack({ part, share, at }: Place): number {
  const { top, height } = part.getBoundingClientRect()
  return top + share * height - at
}
