<script setup lang="ts">
/** `wait` is what the button says while `busy`. Both words lie in the same place, so the button keeps its size. */
const { to, href, tone = 'main', type = 'button', busy = false, wait } = defineProps<{
  to?: string
  href?: string
  tone?: 'main' | 'soft' | 'white'
  type?: 'button' | 'submit'
  busy?: boolean
  wait?: string
}>()
const link = resolveComponent('NuxtLink')
const tag = computed(() => (to ? link : href ? 'a' : 'button'))
const attributes = computed(() => (to ? { to } : href ? { href } : { type }))
</script>

<template>
  <component :is="tag" v-bind="attributes" class="button" :class="tone" :aria-busy="busy || undefined">
    <span v-if="wait" class="words"><span :class="{ off: busy }" :aria-hidden="busy"><slot /></span><span :class="{ off: !busy }" :aria-hidden="!busy">{{ wait }}</span></span>
    <slot v-else />
  </component>
</template>

<style scoped>
.words { display: grid; justify-items: center; }
.words > span { grid-area: 1 / 1; }
.off { visibility: hidden; }
</style>
