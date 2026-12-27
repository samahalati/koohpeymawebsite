import { findPlace, wayBack, type Place } from '~/utils/place'

/**
 * Keep the reader's place while the window is resized. Everything above gets shorter or taller with the window,
 * the walk by thousands of pixels, and what one was looking at would run off the screen.
 */
export default defineNuxtPlugin(() => {
  const QUIET = 200
  let place: Place | undefined, width = innerWidth, resizedAt = -Infinity, timer: ReturnType<typeof setTimeout> | undefined

  const remember = () => {
    const main = document.querySelector('main')
    place = main && scrollY > 0 ? findPlace(main) : undefined
  }
  addEventListener('scroll', () => {
    // while the window changes, the browser scrolls by itself
    if (performance.now() - resizedAt < QUIET) return
    clearTimeout(timer)
    timer = setTimeout(remember, 120)
  }, { passive: true })

  addEventListener('resize', () => {
    // on a phone the browser's bar and the keyboard change the height alone, in the middle of a scroll, and move nothing on the page
    if (innerWidth === width && matchMedia('(pointer: coarse)').matches) return
    width = innerWidth
    resizedAt = performance.now()
    clearTimeout(timer)
    if (place?.part.isConnected) scrollBy({ top: wayBack(place), behavior: 'instant' })
  })
})
