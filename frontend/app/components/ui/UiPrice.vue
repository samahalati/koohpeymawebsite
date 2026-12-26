<script setup lang="ts">
defineProps<{ price: number, finalPrice: number }>()
</script>

<template>
  <span class="price">
    <s v-if="finalPrice < price"><span class="visually-hidden">قیمت قبلی</span>{{ formatNumber(price) }}</s>
    <b>{{ formatNumber(finalPrice) }}<small>تومان</small></b>
  </span>
</template>

<style scoped>
.price { display: inline-flex; flex-direction: column; line-height: 1.35; white-space: nowrap; }
s { font-size: 13px; color: var(--muted); }
b { font-weight: 700; font-size: 16px; }
small { font-size: 13px; font-weight: 400; color: var(--muted); margin-inline-start: 5px; }
</style>
