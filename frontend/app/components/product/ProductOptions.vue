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
      <h2>رنگ <span>{{ color }}</span></h2>
      <UiSwatches v-model="color" :colors="colors" />
    </section>
    <section v-if="sizes.length">
      <h2>سایز <span>{{ choice.size }}</span></h2>
      <div class="sizes" role="group" aria-label="سایز" :aria-describedby="missing ? 'missing-size' : undefined">
        <button v-for="{ label, in_stock } in sizes" :key="label" type="button" :disabled="!in_stock" :aria-pressed="label === choice.size" :aria-label="in_stock ? `سایز ${label}` : `سایز ${label}، ناموجود`" @click="choice = { ...choice, size: label }">{{ label }}</button>
      </div>
      <p v-if="missing" id="missing-size" role="alert">{{ missing }}</p>
    </section>
  </div>
</template>

<style scoped>
.options { display: grid; gap: calc(18 * var(--f)); }
h2 { margin-bottom: 8px; font: 700 var(--size-m)/1.6 var(--text); }
h2 span { margin-inline-start: 6px; font-weight: 400; color: var(--muted); }
.sizes { display: flex; flex-wrap: wrap; gap: 8px; }
.sizes button { min-width: var(--control); height: var(--control); padding-inline: calc(12 * var(--f)); border-radius: var(--round-control); background: var(--tint); font-weight: 600; }
@media (hover: hover) { .sizes button:hover:enabled:not([aria-pressed='true']) { background: var(--tint-deep); } }
.sizes [aria-pressed='true'] { background: var(--brand); color: #fff; }
.sizes button:disabled { opacity: 1; background: var(--surface); color: var(--muted); font-weight: 400; text-decoration: line-through; }
p { margin-top: 8px; color: var(--danger); font-weight: 600; font-size: var(--size-m); }
</style>
