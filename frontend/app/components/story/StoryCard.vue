<script setup lang="ts">
import { Heart } from '@lucide/vue'
import type { Story } from '~/types/story'

const props = defineProps<{ story: Story, frame: number, active: boolean, paused: boolean }>()
const emit = defineEmits<{ ready: [], over: [] }>()

const saved = useSavedStore()
const shown = computed(() => props.story.frames[props.frame]!)
const product = computed(() => shown.value.product)
</script>

<template>
  <article :class="{ active, product }">
    <img :key="shown.photo" class="photo" :src="assetUrl(shown.photo)" :alt="shown.caption" draggable="false" @load="emit('ready')" @error="emit('ready')">
    <div class="top">
      <!-- the bar of the photo on screen is also the clock: when it is full, the next photo comes -->
      <ol v-if="active" class="bars" aria-hidden="true">
        <li v-for="(each, i) in story.frames" :key="each.photo" :class="{ past: i < frame }">
          <i v-if="i === frame" :style="{ animationPlayState: paused ? 'paused' : 'running' }" @animationend="emit('over')" />
        </li>
      </ol>
      <p class="owner"><img :src="assetUrl(story.cover)" alt="" draggable="false"><b>{{ story.name }}</b></p>
    </div>
    <div v-if="active" class="bottom">
      <h2>{{ shown.caption }}</h2>
      <p v-if="product" class="price">
        <span v-if="product.discount_percent" class="discount">٪{{ formatNumber(product.discount_percent) }}</span>
        <b>{{ formatNumber(product.final_price) }}</b> تومان
      </p>
      <div class="actions">
        <UiButton :to="product ? `/product/${product.slug}` : story.to" tone="white" arrow>{{ product ? 'دیدن محصول' : `دیدن ${story.name}` }}</UiButton>
        <button v-if="product" type="button" class="heart" :aria-pressed="saved.has(product.slug)" :aria-label="`نشان کردن ${product.name}`" @click="saved.toggle(product.slug)"><Heart :size="26" /></button>
      </div>
    </div>
  </article>
</template>

<style scoped>
article { position: absolute; inset: 0; overflow: hidden; background: var(--ink-2); color: #fff; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.product { background: var(--tint); }
.product .photo { inset: 17% 8% auto; width: 84%; height: 46%; object-fit: contain; }
.top, .bottom { position: absolute; inset-inline: 0; transition: opacity 0.2s; }
.top { top: 0; padding: 12px 12px 40px; background: linear-gradient(rgb(from var(--ink) r g b / 0.6), transparent); }
.bottom { bottom: 0; display: grid; gap: 12px; padding: 90px 20px max(24px, env(safe-area-inset-bottom)); background: linear-gradient(transparent, rgb(from var(--ink) r g b / 0.82) 62%); }
.product .top { background: linear-gradient(rgb(from var(--ink) r g b / 0.72), transparent); }
.product .bottom { padding-top: 26px; background: var(--ink); }
.bars { display: flex; gap: 4px; margin-bottom: 12px; }
.bars li { flex: 1; height: 3px; border-radius: 3px; overflow: hidden; background: rgb(255 255 255 / 0.38); }
.bars .past { background: #fff; }
.bars i { display: block; height: 100%; background: #fff; transform-origin: right; animation: fill 5s linear both; }
@keyframes fill { from { transform: scaleX(0); } }
.owner { display: flex; align-items: center; gap: 10px; font-size: 15px; }
.owner img { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; background: var(--tint); }
h2 { font-size: clamp(21px, 3vh, 27px); }
.price { display: flex; align-items: center; gap: 8px; }
.price b { font-size: 21px; }
.discount { padding: 1px 9px; border-radius: 8px; background: var(--accent); color: var(--ink); font-weight: 700; font-size: 14px; }
.actions { display: flex; align-items: center; justify-content: space-between; }
.heart { width: 48px; height: 48px; display: grid; place-items: center; }
.heart[aria-pressed="true"] :deep(svg) { fill: var(--accent); stroke: var(--accent); }
@media (prefers-reduced-motion: reduce) { .bars i { animation: none; } }
</style>
