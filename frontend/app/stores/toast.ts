export const useToastStore = defineStore('toast', () => {
  const message = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  function show(text: string) {
    message.value = text
    clearTimeout(timer)
    // a longer message, such as why something failed, stays long enough to be read
    timer = setTimeout(() => { message.value = '' }, Math.max(3200, 80 * text.length))
  }
  return { message, show }
})
