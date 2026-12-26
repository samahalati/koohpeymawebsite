<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
type Says = [title: string, text: string]
const TEXTS: Record<number, Says> = {
  403: ['این بخش برای مدیر فروشگاه است', 'اگر مدیری، با شمارهٔ مدیر وارد شو.'],
  404: ['این صفحه پیدا نشد', 'شاید نشانی عوض شده یا کالا دیگر فروخته نمی‌شود.'],
}
const says = computed<Says>(() => TEXTS[error.statusCode ?? 500] ?? ['صفحه باز نشد', 'کمی بعد دوباره امتحان کن.'])
useHead({ title: () => says.value[0] })
</script>

<template>
  <NuxtLayout>
    <UiNotice class="page" is-page icon="compass" :title="says[0]" :text="says[1]">
      <UiButton @click="clearError({ redirect: '/' })">صفحهٔ اصلی</UiButton>
      <UiButton tone="quiet" @click="clearError({ redirect: '/shop' })">فروشگاه</UiButton>
    </UiNotice>
  </NuxtLayout>
</template>
