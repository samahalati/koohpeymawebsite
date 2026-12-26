<script setup lang="ts">
defineProps<{ price: number, finalPrice: number }>()
</script>

<template>
  <span class="price">
    <s v-if="finalPrice < price"><span class="visually-hidden">قیمت قبلی</span>{{ formatNumber(price) }}</s>
    <b>{{ formatNumber(finalPrice) }} <small>تومان</small></b>
  </span>
</template>

<style scoped>
.price { display: inline-flex; flex-direction: column; line-height: 1.35; }
/* where a card is narrow the word goes under the number */
small { display: inline-block; }
s { font-size: var(--size-s); color: var(--muted); }
b { font-weight: 700; font-size: var(--size-m); }
small { font-size: var(--size-s); font-weight: 400; color: var(--muted); }
</style>
