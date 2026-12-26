<script setup lang="ts">
const { slug } = defineProps<{ slug: string }>()
const emit = defineEmits<{ added: [] }>()
const { $shop } = useNuxtApp()
const session = useSessionStore(), toast = useToastStore()
const { data: reviews, refresh } = await useAsyncData(`reviews-${slug}`, () => $shop.reviews(slug), { default: () => [] })

const average = computed(() => reviews.value.reduce((sum, { rating }) => sum + rating, 0) / reviews.value.length)
const spread = computed(() => [5, 4, 3, 2, 1].map(rating => ({ rating, count: reviews.value.filter(each => each.rating === rating).length })))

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
    <h2>نظر خریدارها</h2>
    <div class="columns">
      <aside>
        <div v-if="reviews.length" class="score">
          <b>{{ formatNumber(average) }}</b><span>از ۵، با {{ formatNumber(reviews.length) }} نظر</span>
          <dl>
            <div v-for="{ rating, count } in spread" :key="rating"><dt>{{ formatNumber(rating) }}</dt><dd><i :style="{ width: `${count / reviews.length * 100}%` }" /><span class="visually-hidden">{{ formatNumber(count) }} نظر</span></dd></div>
          </dl>
        </div>
        <form v-if="session.user" novalidate @submit.prevent="send">
          <fieldset>
            <legend>نظر خودت را بنویس</legend>
            <label v-for="value in 5" :key="value" :class="{ on: value <= form.rating }">
              <input v-model="form.rating" type="radio" name="rating" :value="value" class="visually-hidden">
              <UiIcon name="star" :size="30" :filled="value <= form.rating" /><span class="visually-hidden">{{ formatNumber(value) }} از ۵</span>
            </label>
          </fieldset>
          <p v-if="fields.rating" class="error" role="alert">{{ fields.rating }}</p>
          <UiField v-model="form.body" label="متن نظر" multiline :error="fields.body" placeholder="کجا و چطور استفاده‌اش کردی؟" />
          <p v-if="refusal && !fields.rating" class="error" role="alert">{{ refusal }}</p>
          <UiButton type="submit" :disabled="isBusy">ثبت نظر</UiButton>
        </form>
        <div v-else class="invite">
          <p>برای نوشتن نظر وارد حسابت شو.</p>
          <UiButton :to="`/login?next=/product/${slug}`">ورود یا ثبت‌نام</UiButton>
        </div>
      </aside>

      <ul v-if="reviews.length">
        <li v-for="review in reviews" :key="review.id" :class="{ low: review.rating < 3 }">
          <p class="stars" :aria-label="`${formatNumber(review.rating)} از ۵`" role="img"><UiIcon v-for="value in 5" :key="value" name="star" :size="19" :filled="value <= review.rating" /></p>
          <blockquote>{{ review.body }}</blockquote>
          <footer><b>{{ review.author }}</b><time :datetime="review.created_at">{{ formatDate(review.created_at) }}</time></footer>
        </li>
      </ul>
      <p v-else class="none"><UiIcon name="message" :size="32" />هنوز کسی نظر نداده. اگر استفاده‌اش کرده‌ای، اولین نظر را بنویس.</p>
    </div>
  </section>
</template>

<style scoped>
.reviews { scroll-margin-top: 110px; }
h2 { font-size: var(--size-title); margin-bottom: 20px; }
.columns { display: grid; grid-template-columns: clamp(162px, 91px + 18.25vw, 340px) minmax(0, 1fr); gap: max(10px, 16 * var(--u)); align-items: start; }
aside { display: grid; gap: 16px; }
.score { padding-bottom: 8px; }
.score > b { margin-inline-end: 10px; font: 700 max(34px, 58 * var(--u))/1.1 var(--display); }
.score > span { color: var(--muted); }
dl { display: grid; gap: 6px; margin-top: 14px; }
dl div { display: grid; grid-template-columns: 1em 1fr; align-items: center; gap: 12px; font-size: var(--size-s); }
dd { height: 10px; border-radius: var(--round-s); overflow: hidden; background: var(--tint); }
i { display: block; height: 100%; background: var(--ink); }
form, .invite { display: grid; gap: 12px; justify-items: start; padding: calc(22 * var(--f)) max(12px, 24 * var(--u)); border-radius: var(--round-l); background: var(--surface); }
form > .field { width: 100%; }
fieldset { display: flex; align-items: center; margin: 0; margin-inline-start: calc(-8 * var(--u)); padding: 0; border: 0; }
legend { padding-inline-start: 8px; font-weight: 700; font-size: var(--size-l); }
label { width: clamp(27px, 18.6px + 2.15vw, 48px); height: var(--control); display: grid; place-items: center; cursor: pointer; }
label.on { color: var(--accent-deep); }
label:has(:focus-visible) { outline: var(--frame); border-radius: var(--round-l); }
.error { color: var(--danger); font-size: var(--size-s); }
/* each opinion is as tall as its words, so the cards fill columns like stones in a wall */
ul { columns: 2 210px; column-gap: 16px; }
li { display: grid; gap: 14px; margin-bottom: max(10px, 16 * var(--u)); padding: max(14px, 24 * var(--u)); border-radius: var(--round-l); background: var(--surface); break-inside: avoid; }
li.low { background: var(--accent-tint); }
.stars { display: flex; gap: 3px; color: var(--ink); }
blockquote { margin: 0; font-size: var(--size-l); line-height: 1.95; overflow-wrap: anywhere; white-space: pre-line; }
li footer { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 12px; font-size: var(--size-s); }
time { color: var(--muted); }
.none { display: flex; align-items: center; gap: 14px; padding-block: 22px; color: var(--muted); }
</style>
