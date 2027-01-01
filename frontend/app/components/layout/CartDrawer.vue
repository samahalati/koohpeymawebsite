<script setup lang="ts">
import type { Quote } from '~/types/shop'

const cart = useCartStore(), toast = useToastStore()
/** The priced lines still in the basket, with the number chosen now: both follow the press, before the shop has answered. */
const lines = computed(() => (cart.quote?.lines ?? []).flatMap((priced) => {
  const kept = cart.lines.find(line => line.slug === priced.product.slug && line.color === priced.color && line.size === priced.size)
  return kept ? [{ ...priced, quantity: kept.quantity, total: priced.product.final_price * kept.quantity }] : []
}))

/** The name of what was taken out last, said beside the way back. */
const gone = ref('')
const back = useTemplateRef<HTMLButtonElement>('back')
const focusBack = () => nextTick(() => back.value?.focus())
function remove({ product, color, size }: Quote['lines'][number]) {
  gone.value = `${product.kind} ${product.name} از سبد برداشته شد`
  void cart.remove({ slug: product.slug, color, size })
  void focusBack()
}
function empty() {
  gone.value = 'سبد خالی شد'
  void cart.empty()
  void focusBack()
}
</script>

<template>
  <UiDrawer v-model:open="cart.isOpen" side="left" label="سبد خرید">
    <div class="sheet">
      <header>
        <h2>سبد خرید</h2>
        <button type="button" class="shut" aria-label="بستن سبد" @click="cart.isOpen = false"><UiIcon name="close" :size="22" /></button>
      </header>
      <p v-if="cart.failed" class="note" role="alert">قیمت‌ها به‌روز نشد. <button type="button" class="link" @click="cart.reprice()">دوباره</button></p>
      <!-- the drawer lies over the page's own messages, so it says them here -->
      <p v-if="toast.message" class="note">{{ toast.message }}</p>
      <div role="status">
        <p v-if="cart.removed.length" class="gone"><span>{{ gone }}</span><button ref="back" type="button" class="link" @click="cart.undo()">برگرداندن</button></p>
      </div>
      <TransitionGroup v-if="lines.length" tag="ul" name="line" class="cascade">
        <li v-for="line in lines" :key="[line.product.slug, line.color, line.size].join()">
          <span class="picture"><ProductPicture :image="line.product.images[0]" alt="" /></span>
          <div>
            <NuxtLink :to="`/product/${line.product.slug}`">{{ line.product.kind }} {{ line.product.name }}</NuxtLink>
            <span v-if="line.color || line.size" class="choice">{{ describeChoice(line) }}</span>
            <b>{{ formatNumber(line.total) }} تومان</b>
            <span class="row">
              <UiQuantity :value="line.quantity" :max="line.product.stock" :name="line.product.name" @change="cart.set({ slug: line.product.slug, color: line.color, size: line.size, quantity: $event })" />
              <button type="button" class="bin" :aria-label="`برداشتن ${line.product.name} از سبد`" title="برداشتن از سبد" @click="remove(line)"><UiIcon name="trash" :size="20" /></button>
            </span>
          </div>
        </li>
      </TransitionGroup>
      <div v-else-if="!cart.lines.length" class="empty">
        <p>هنوز چیزی در سبد نیست.</p>
        <UiButton @click="cart.isOpen = false">برگشت به محصولات</UiButton>
      </div>
      <p v-else class="empty" role="status">در حال آوردن سبد…</p>
      <footer v-if="cart.quote && lines.length">
        <button type="button" class="all" @click="empty"><UiIcon name="trash" :size="18" />خالی کردن سبد</button>
        <dl :class="{ old: cart.isPricing }">
          <dt>کالاها</dt><dd>{{ formatNumber(cart.quote.subtotal) }}</dd>
          <dt>ارسال</dt><dd>{{ cart.quote.shipping_fee ? formatNumber(cart.quote.shipping_fee) : 'رایگان' }}</dd>
          <dt><b>جمع</b></dt><dd><b>{{ formatNumber(cart.quote.total) }} تومان</b></dd>
        </dl>
        <p v-if="cart.quote.shipping_fee" class="more">{{ formatNumber(cart.quote.free_from - cart.quote.subtotal) }} تومان دیگر تا ارسال رایگان</p>
        <UiButton to="/checkout">ثبت سفارش</UiButton>
      </footer>
    </div>
  </UiDrawer>
</template>

<style scoped>
.sheet { height: 100%; display: flex; flex-direction: column; padding: 20px clamp(16px, 5vw, 28px); }
header { display: flex; justify-content: space-between; align-items: center; }
h2 { font-size: var(--size-xl); }
.shut, .bin { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--round-control); }
@media (hover: hover) { .shut:hover:enabled { background: var(--tint); } }
.bin { background: var(--surface); color: var(--muted); }
@media (hover: hover) { .bin:hover:enabled { background: var(--danger-tint); color: var(--danger); } }
ul { position: relative; flex: 1; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; margin-block: 8px; }
/* a line taken out leaves to the side, and the ones below move up */
.line-leave-active { position: absolute; inset-inline: 0; transition: opacity 0.2s, transform 0.2s var(--ease-drawer); pointer-events: none; }
.line-leave-to { opacity: 0; transform: translateX(-64px); }
.line-move { transition: transform 0.28s var(--ease-drawer); }
li { display: flex; gap: 16px; padding-block: 12px; }
.picture { flex: 0 0 92px; height: 100px; padding: 8px; background: var(--surface); border-radius: var(--round-s); }
.choice { color: var(--muted); }
li > div { flex: 1; min-width: 0; display: grid; gap: 4px; font-size: var(--size-m); overflow-wrap: anywhere; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.empty { flex: 1; display: grid; place-content: center; justify-items: center; gap: 16px; }
.note, .gone { margin-top: 8px; padding: 8px 16px; border-radius: var(--round-s); }
.note { background: var(--accent-tint); }
.note button { margin-inline: 0; }
.gone { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: var(--surface); font-size: var(--size-m); }
.gone span { min-width: 0; overflow-wrap: anywhere; }
.gone button { flex: none; min-height: 44px; margin: 0; }
footer { display: grid; gap: 12px; }
.all { justify-self: start; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding-inline: 12px; border-radius: var(--round-control); color: var(--muted); font-size: var(--size-m); }
@media (hover: hover) { .all:hover:enabled { background: var(--danger-tint); color: var(--danger); } }
dl { display: grid; grid-template-columns: 1fr auto; gap: 4px; }
/* sums from before the last press */
.old { color: var(--muted); }
.more { font-size: var(--size-s); color: var(--muted); }
</style>
