/** `v-arrive` on a list: its items wait below the window and rise when the list is first scrolled to. Without scripts, or with less motion, they are simply there. */
export default defineNuxtPlugin((nuxtApp) => {
  let watcher: IntersectionObserver | undefined
  const observer = () => watcher ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      target.classList.replace('waiting', 'arrived')
      watcher!.unobserve(target)
    }
  }, { rootMargin: '0px 0px -10% 0px' })

  nuxtApp.vueApp.directive<HTMLElement>('arrive', {
    getSSRProps: () => ({}),
    mounted(element) {
      // what is already on the screen stays as it is, or it would blink
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || element.getBoundingClientRect().top < innerHeight) return
      element.classList.add('waiting')
      observer().observe(element)
    },
    unmounted: element => watcher?.unobserve(element),
  })
})
