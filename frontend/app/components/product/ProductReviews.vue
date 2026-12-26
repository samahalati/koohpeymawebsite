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
      <p v-else class="none"><UiIcon name="message" :size="44" />هنوز کسی نظر نداده. اگر استفاده‌اش کرده‌ای، اولین نظر را بنویس.</p>
    </div>
  </section>
</template>

<style scoped>
.reviews { scroll-margin-top: 110px; }
h2 { font-size: clamp(23px, 2.3vw, 32px); margin-bottom: 20px; }
.columns { display: grid; grid-template-columns: 340px minmax(0, 1fr); gap: 16px; align-items: start; }
aside { display: grid; gap: 16px; }
.score { padding: 22px 24px; border-radius: var(--round-m); background: var(--ink); color: #fff; }
.score > b { margin-inline-end: 10px; font: 700 58px/1.1 var(--display); }
.score > span { color: #c9dcde; }
dl { display: grid; gap: 6px; margin-top: 14px; }
dl div { display: grid; grid-template-columns: 1em 1fr; align-items: center; gap: 12px; font-size: 14px; }
dd { height: 10px; border-radius: 3px; overflow: hidden; background: var(--ink-2); }
i { display: block; height: 100%; background: var(--accent); }
form, .invite { display: grid; gap: 12px; justify-items: start; padding: 22px 24px; border-radius: var(--round-m); background: var(--tint); }
form > .field { width: 100%; }
fieldset { display: flex; align-items: center; margin: 0; margin-inline-start: -8px; padding: 0; border: 0; }
legend { padding-inline-start: 8px; font-weight: 700; font-size: 17px; }
label { width: 46px; height: 46px; display: grid; place-items: center; cursor: pointer; --icon-mark: transparent; }
label.on { color: var(--accent-deep); --icon-mark: var(--accent-deep); }
label:focus-within { outline: 3px solid var(--brand); border-radius: 10px; }
.error { color: var(--danger); font-size: 14px; }
/* each opinion is as tall as its words, so the cards fill columns like stones in a wall */
ul { columns: 2; column-gap: 16px; }
li { display: grid; gap: 14px; margin-bottom: 16px; padding: 24px; border-radius: var(--round-m); background: var(--surface); break-inside: avoid; }
li.low { background: var(--accent-tint); }
.stars { display: flex; gap: 3px; color: var(--ink); --icon-mark: transparent; }
blockquote { margin: 0; font-size: 18px; line-height: 1.95; overflow-wrap: anywhere; white-space: pre-line; }
li footer { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-size: 14px; }
time { color: var(--muted); }
.none { display: grid; justify-items: center; gap: 12px; padding: 60px 24px; border-radius: var(--round-m); background: var(--surface); text-align: center; }
@media (max-width: 1100px) { ul { columns: 1; } }
@media (max-width: 860px) { .columns { grid-template-columns: minmax(0, 1fr); } }
</style>
