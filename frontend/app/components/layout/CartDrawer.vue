<script setup lang="ts">
const cart = useCartStore()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const lines = computed(() => cart.quote?.lines ?? [])

watch(() => cart.isOpen, open => (open ? dialog.value?.showModal() : dialog.value?.close()))
watch(useRoute(), () => { cart.isOpen = false })
</script>

<template>
  <dialog ref="dialog" class="drawer" aria-labelledby="cart-title" @close="cart.isOpen = false" @click.self="cart.isOpen = false">
    <div class="sheet">
      <header>
        <h2 id="cart-title">سبد خرید</h2>
        <button type="button" class="icon" aria-label="بستن سبد" @click="cart.isOpen = false"><UiIcon name="close" :size="22" /></button>
      </header>
      <p v-if="cart.failed" class="note" role="alert">قیمت‌ها به‌روز نشد. <button type="button" @click="cart.reprice()">دوباره</button></p>
      <ul v-if="lines.length">
        <li v-for="{ product, quantity, total, color, size } in lines" :key="[product.slug, color, size].join()">
          <span class="picture"><ProductPicture :image="product.images[0]" alt="" /></span>
          <div>
            <NuxtLink :to="`/product/${product.slug}`">{{ product.kind }} {{ product.name }}</NuxtLink>
            <span v-if="color || size" class="choice">{{ describeChoice({ color, size }) }}</span>
            <b>{{ formatNumber(total) }} تومان</b>
            <UiQuantity :value="quantity" :max="product.stock" :name="product.name" removable @change="cart.set({ slug: product.slug, color, size, quantity: $event })" />
          </div>
        </li>
      </ul>
      <div v-else class="empty">
        <p>هنوز چیزی در سبد نیست.</p>
        <UiButton @click="cart.isOpen = false">برگشت به محصولات</UiButton>
      </div>
      <footer v-if="cart.quote && lines.length">
        <dl>
          <dt>کالاها</dt><dd>{{ formatNumber(cart.quote.subtotal) }}</dd>
          <dt>ارسال</dt><dd>{{ cart.quote.shipping_fee ? formatNumber(cart.quote.shipping_fee) : 'رایگان' }}</dd>
          <dt><b>جمع</b></dt><dd><b>{{ formatNumber(cart.quote.total) }} تومان</b></dd>
        </dl>
        <UiButton to="/checkout" tone="brand">ثبت سفارش</UiButton>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.drawer { width: min(430px, 100%); height: 100dvh; max-height: none; max-width: none; margin: 0 auto 0 0; padding: 0; border: 0; background: #fff; color: inherit; border-radius: 0 var(--round-l) var(--round-l) 0; }
.drawer[open] { animation: arrive 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
.drawer::backdrop { background: rgb(from var(--ink) r g b / 0.5); }
@keyframes arrive { from { transform: translateX(-100%); } }
.sheet { height: 100%; display: flex; flex-direction: column; padding: 22px clamp(18px, 5vw, 28px); }
header { display: flex; justify-content: space-between; align-items: center; }
h2 { font-size: 21px; }
.icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--round-control); }
.icon:hover:enabled { background: var(--tint); }
ul { flex: 1; overflow-y: auto; margin-block: 10px; }
li { display: flex; gap: 16px; padding-block: 18px; border-bottom: 1px solid var(--line); }
.picture { flex: 0 0 92px; height: 100px; padding: 8px; background: var(--surface); border-radius: var(--round-s); }
.choice { color: var(--muted); }
li > div { flex: 1; display: grid; gap: 4px; font-size: 15px; }
.empty { flex: 1; display: grid; place-content: center; justify-items: center; gap: 18px; }
.note { margin-top: 10px; padding: 8px 16px; border-radius: var(--round-s); background: var(--accent-tint); }
.note button { font-weight: 700; text-decoration: underline; min-height: 44px; }
footer { display: grid; gap: 18px; }
dl { display: grid; grid-template-columns: 1fr auto; gap: 4px; }
</style>
