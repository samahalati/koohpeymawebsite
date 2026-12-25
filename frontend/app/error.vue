<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const isMissing = computed(() => error.statusCode === 404)
useHead({ title: () => (isMissing.value ? 'پیدا نشد' : 'مشکلی پیش آمد') })
</script>

<template>
  <NuxtLayout>
    <UiNotice :title="isMissing ? 'این صفحه پیدا نشد' : 'صفحه باز نشد'" :text="isMissing ? 'شاید نشانی عوض شده یا کالا دیگر فروخته نمی‌شود.' : 'کمی بعد دوباره امتحان کن.'">
      <UiButton @click="clearError({ redirect: '/' })">صفحهٔ اصلی</UiButton>
      <UiButton tone="quiet" arrow @click="clearError({ redirect: '/shop' })">فروشگاه</UiButton>
    </UiNotice>
  </NuxtLayout>
</template>
