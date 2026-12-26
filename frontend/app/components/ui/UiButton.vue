<script setup lang="ts">
const { to, href, tone = 'main', type = 'button' } = defineProps<{
  to?: string
  href?: string
  tone?: 'main' | 'soft' | 'white'
  type?: 'button' | 'submit'
}>()
const link = resolveComponent('NuxtLink')
const tag = computed(() => (to ? link : href ? 'a' : 'button'))
const attributes = computed(() => (to ? { to } : href ? { href } : { type }))
</script>

<template>
  <component :is="tag" v-bind="attributes" class="button" :class="tone"><slot /></component>
</template>
