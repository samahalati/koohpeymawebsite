/** Browsers draw the focus frame after a dialog closes, even for someone who only clicks. This tells the styles who uses the keyboard. */
export default defineNuxtPlugin(() => {
  const root = document.documentElement
  window.addEventListener('pointerdown', () => root.toggleAttribute('data-pointer', true), true)
  window.addEventListener('keydown', ({ key }) => { if (key === 'Tab') root.toggleAttribute('data-pointer', false) }, true)
})
