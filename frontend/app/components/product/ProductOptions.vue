<script setup lang="ts">
import type { Choice, ProductCard } from '~/types/shop'

/** The colours and sizes of a product. A size that is sold out stays in its place, crossed out. */
const { product, missing } = defineProps<{ product: Pick<ProductCard, 'options'>, missing?: string }>()
const choice = defineModel<Choice>({ required: true })
const colors = computed(() => optionsOf(product, 'color')), sizes = computed(() => optionsOf(product, 'size'))
const color = computed({ get: () => choice.value.color, set: value => (choice.value = { ...choice.value, color: value }) })
</script>

<template>
  <div class="options">
    <section v-if="colors.length">
      <div class="head"><h2>رنگ</h2><span>{{ color }}</span></div>
      <UiSwatches v-model="color" :colors="colors" />
    </section>
    <section v-if="sizes.length">
      <!-- the warning takes the place of the heading: a line of its own would push the buy button from under the finger -->
      <div class="head"><h2 :class="{ warn: missing }">{{ missing || 'سایز' }}</h2><span>{{ choice.size }}</span></div>
      <p class="visually-hidden" role="alert">{{ missing }}</p>
      <div class="sizes" role="group" aria-label="سایز">
        <button v-for="{ label, in_stock } in sizes" :key="label" type="button" :disabled="!in_stock" :aria-pressed="label === choice.size" :aria-label="in_stock ? `سایز ${label}` : `سایز ${label}، ناموجود`" @click="choice = { ...choice, size: label }">{{ label }}</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.options { display: grid; gap: 12px; }
.head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; margin-bottom: 8px; font-size: var(--size-m); }
h2 { font: 700 var(--size-m)/1.6 var(--text); }
.head span { color: var(--muted); }
.sizes { display: flex; flex-wrap: wrap; gap: 4px; }
.sizes button { min-width: 38px; height: 38px; padding-inline: 8px; border-radius: var(--round-control); background: var(--surface); font-weight: 500; }
@media (hover: hover) { .sizes button:hover:enabled:not([aria-pressed='true']) { background: var(--tint); } }
.sizes [aria-pressed='true'] { background: var(--brand); color: var(--white); }
.sizes button:disabled { opacity: 1; cursor: not-allowed; background: var(--surface); color: var(--muted); font-weight: 400; text-decoration: line-through; }
.warn { color: var(--danger); }
</style>
