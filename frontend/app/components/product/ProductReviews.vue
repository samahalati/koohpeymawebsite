<script setup lang="ts">
import { Star } from '@lucide/vue'

const { slug } = defineProps<{ slug: string }>()
const emit = defineEmits<{ added: [] }>()
const { $shop } = useNuxtApp()
const session = useSessionStore(), toast = useToastStore()
const { data: reviews, refresh } = await useAsyncData(`reviews-${slug}`, () => $shop.reviews(slug), { default: () => [] })

const { form, clear } = useDraft(`review.${slug}`, { rating: 0, body: '' })
const { isBusy, refusal, fields, submit } = useSubmit(() => $shop.addReview(slug, { ...form.value }))

async function send() {
  if (!form.value.rating) {
    fields.value = { rating: 'از یک تا پنج ستاره بده.' }
    return
  }
  if (!await submit()) return
  clear()
  toast.show('نظرت ثبت شد')
  await refresh()
  emit('added')
}
</script>

<template>
  <section class="section reviews">
    <h2>نظرها</h2>
    <div class="columns">
      <ul v-if="reviews.length">
        <li v-for="review in reviews" :key="review.id">
          <p class="who"><b>{{ review.author }}</b><UiRating :rating="review.rating" /><time :datetime="review.created_at">{{ formatDate(review.created_at) }}</time></p>
          <p>{{ review.body }}</p>
        </li>
      </ul>
      <p v-else class="none">هنوز کسی نظر نداده. اگر استفاده‌اش کرده‌ای، اولین نظر را بنویس.</p>

      <form v-if="session.user" novalidate @submit.prevent="send">
        <fieldset>
          <legend>امتیاز</legend>
          <label v-for="value in 5" :key="value" :class="{ on: value <= form.rating }">
            <input v-model="form.rating" type="radio" name="rating" :value="value" class="visually-hidden">
            <Star :size="28" :fill="value <= form.rating ? 'currentColor' : 'none'" aria-hidden="true" /><span class="visually-hidden">{{ formatNumber(value) }} از ۵</span>
          </label>
        </fieldset>
        <p v-if="fields.rating" class="error" role="alert">{{ fields.rating }}</p>
        <UiField v-model="form.body" label="نظرت" multiline :error="fields.body" placeholder="کجا و چطور استفاده‌اش کردی؟" />
        <p v-if="refusal && !fields.rating" class="error" role="alert">{{ refusal }}</p>
        <button type="submit" class="send" :disabled="isBusy">ثبت نظر</button>
      </form>
      <div v-else class="invite">
        <p>برای نوشتن نظر وارد حسابت شو.</p>
        <UiButton :to="`/login?next=/product/${slug}`">ورود یا ثبت‌نام</UiButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.reviews { scroll-margin-top: 110px; }
h2 { font-size: 22px; margin-bottom: 14px; }
.columns { display: grid; grid-template-columns: 1.3fr 1fr; gap: clamp(24px, 4vw, 64px); align-items: start; }
li { padding-block: 18px; border-bottom: 1px solid var(--line); }
.who { display: flex; align-items: center; gap: 14px; }
time { margin-inline-start: auto; font-size: 14px; color: var(--muted); }
.none { color: var(--muted); }
form, .invite { display: grid; gap: 14px; justify-items: start; padding: 24px; border-radius: var(--round-m); background: var(--surface); }
form > .field { width: 100%; }
fieldset { display: flex; align-items: center; border: 0; margin: 0; padding: 0; }
legend { font-weight: 600; font-size: 15px; }
label { width: 44px; height: 44px; display: grid; place-items: center; cursor: pointer; color: var(--muted); }
label.on { color: var(--accent-deep); }
label:focus-within { outline: 3px solid var(--brand); border-radius: 10px; }
.error { color: var(--danger); font-size: 14px; }
.send { min-height: 48px; padding-inline: 28px; border-radius: 99px; background: var(--ink); color: #fff; font-weight: 600; }
.send:hover:enabled { background: var(--brand); }
@media (max-width: 860px) { .columns { grid-template-columns: minmax(0, 1fr); } }
</style>
