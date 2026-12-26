const WRITTEN = new Set(['text', 'search', 'tel', 'textarea'])

/**
 * Whatever keyboard is used, fields show Persian letters and digits. It runs before the fields' own listeners,
 * so they never see the other forms. A field that wants Latin letters says so with dir="ltr".
 */
export default defineNuxtPlugin(() => {
  function rewrite({ target }: Event) {
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return false
    if (!WRITTEN.has(target.type) || target.dir === 'ltr') return false
    const text = toPersian(target.value)
    if (text === target.value) return false
    const { selectionStart, selectionEnd } = target
    target.value = text
    target.setSelectionRange(selectionStart, selectionEnd)
    return true
  }
  // while a phone's keyboard is still putting a word together, the text is not ours to change
  document.addEventListener('input', (event) => { if (!(event as InputEvent).isComposing) rewrite(event) }, true)
  document.addEventListener('compositionend', (event) => {
    if (rewrite(event)) event.target!.dispatchEvent(new Event('input', { bubbles: true }))
  }, true)
})
