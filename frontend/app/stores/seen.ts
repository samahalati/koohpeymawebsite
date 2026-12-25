const REMEMBERED = 400

/** The story photos this visitor has watched. A new photo makes its circle bright again. */
export const useSeenStore = defineStore('seen', () => {
  const photos = ref<string[]>([])

  const has = (photo: string) => photos.value.includes(photo)
  function add(photo: string) {
    if (has(photo)) return
    photos.value = [...photos.value, photo].slice(-REMEMBERED)
    storage.write('seen', photos.value)
  }
  const restore = () => { photos.value = storage.read<string[]>('seen', []) }
  return { has, add, restore }
})
