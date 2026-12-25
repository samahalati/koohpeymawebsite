export const useToastStore = defineStore('toast', () => {
  const message = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  function show(text: string) {
    message.value = text
    clearTimeout(timer)
    timer = setTimeout(() => { message.value = '' }, 3200)
  }
  return { message, show }
})
