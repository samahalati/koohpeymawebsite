<script setup lang="ts">
const { $shop } = useNuxtApp()
const saved = useSavedStore()
const { data: products, status } = useListedProducts('wishlist', () => saved.slugs, async slugs => (await $shop.products({ slugs: slugs.join(), page_size: saved.limit })).results)
</script>

<template>
  <div class="page">
    <PageTitle title="نشان‌شده‌ها" text="کالاهایی که با قلب نشان کرده‌ای. روی همین مرورگر می‌مانند." />
    <h2 v-if="products.length" class="visually-hidden">کالاها</h2>
    <ProductGrid v-if="products.length" :products="products" />
    <UiNotice v-else-if="saved.isKnown && !saved.slugs.length" icon="heart" title="هنوز چیزی نشان نکرده‌ای" text="روی قلب هر کالا بزن تا اینجا جمع شود."><UiButton to="/shop">رفتن به فروشگاه</UiButton></UiNotice>
    <p v-else role="status" class="coming">{{ status === 'error' ? 'فهرست بارگذاری نشد. صفحه را تازه کن.' : 'در حال آوردن کالاها…' }}</p>
  </div>
</template>
