<script setup lang="ts">
import type { Story, StoryPlace } from '~/types/story'

/** How many stories wait on each side of the open one. */
const WAITING = 2

const props = defineProps<{ stories: Story[] }>()
const seen = useSeenStore()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const place = ref<StoryPlace>()
const origin = ref('50% 50%')
/** Grows with every move, so going back to the same photo starts its bar again. */
const turn = ref(0)
const isReady = ref(false), isStopped = ref(false), isAway = ref(false)

const frame = computed(() => place.value && props.stories[place.value.story]?.frames[place.value.frame])
const cards = computed(() => props.stories
  .map((story, i) => ({ story, i, offset: i - (place.value?.story ?? 0) }))
  .filter(({ offset }) => Math.abs(offset) <= WAITING))

function show(next: StoryPlace | null) {
  if (!next) return close()
  const same = next.story === place.value?.story && next.frame === place.value.frame
  if (!same) isReady.value = false
  isStopped.value = false
  place.value = next
  turn.value++
}
const showStory = (story: number) => show({ story, frame: startOf(props.stories[story]!, seen.has) })
const move = (by: 1 | -1) => { if (place.value) show(step(props.stories, place.value, by, seen.has)) }
const close = () => dialog.value?.close()

const { isPressed, isHeld, pull, listeners } = useStoryGestures({
  // the page reads from right to left, so what comes next is on the left
  tap: side => move(side === 'left' ? 1 : -1),
  swipe: (direction) => { if (place.value && props.stories[place.value.story + direction]) showStory(place.value.story + direction) },
  dismiss: close,
})
const isPaused = computed(() => !isReady.value || isStopped.value || isPressed.value || isAway.value)
/** The first and the last story resist the pull. */
const across = computed(() => (props.stories[(place.value?.story ?? 0) + Math.sign(pull.across)] ? pull.across : pull.across / 4))

async function open(slug: string, circle: HTMLElement) {
  const { left, top, width, height } = circle.getBoundingClientRect()
  origin.value = `${left + width / 2}px ${top + height / 2}px`
  showStory(props.stories.findIndex(story => story.slug === slug))
  await nextTick()
  dialog.value?.showModal()
  // the browser would pick the first button, and the space bar would press it
  dialog.value?.focus()
}
function onReady() {
  isReady.value = true
  seen.add(frame.value!.photo)
  const following = props.stories[place.value!.story]!.frames[place.value!.frame + 1]
  if (following) new Image().src = assetUrl(following.photo)
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') move(1)
  else if (event.key === 'ArrowRight') move(-1)
  else if (event.key === ' ' && !(event.target as Element).closest('a, button')) isStopped.value = !isStopped.value
  else return
  event.preventDefault()
}
const onVisibility = () => { isAway.value = document.hidden }

watch(useRoute(), close)
// a button of the last photo may have held the focus; without it the arrow keys would go nowhere
watch(turn, () => { if (!dialog.value?.contains(document.activeElement)) dialog.value?.focus() }, { flush: 'post' })
onMounted(() => document.addEventListener('visibilitychange', onVisibility))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisibility))
defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog" class="viewer on-dark" :class="{ held: isHeld, dragged: pull.across || pull.down }" aria-label="استوری" tabindex="-1"
    :style="{ '--origin': origin, '--across': across, '--down': `${pull.down}px` }" @close="place = undefined" @keydown="onKey" @click.self="close"
  >
    <div v-if="place && frame" class="stage" v-on="listeners" @contextmenu.prevent>
      <div v-for="{ story, i, offset } in cards" :key="story.slug" class="side" :class="{ front: !offset }" :style="{ '--offset': offset, '--side': Math.sign(offset), '--far': Math.abs(offset) }">
        <StoryCard
          :key="offset ? 'waiting' : turn" :story="story" :frame="offset ? startOf(story, seen.has) : place.frame" :active="!offset" :paused="isPaused"
          @ready="offset || onReady()" @over="move(1)"
        />
        <button v-if="offset" type="button" class="jump" :aria-label="`استوری ${story.name}`" @click="showStory(i)" />
      </div>
      <span v-if="!isReady" class="spinner" />
      <div class="controls">
        <button type="button" :aria-label="isStopped ? 'ادامه' : 'توقف'" @click="isStopped = !isStopped"><UiIcon v-if="isStopped" name="play" :size="22" /><UiIcon v-else name="pause" :size="22" /></button>
        <button type="button" aria-label="بستن استوری" @click="close"><UiIcon name="close" :size="26" /></button>
      </div>
      <button type="button" class="arrow back" aria-label="عکس قبلی" @click="move(-1)"><UiIcon name="back" :size="22" /></button>
      <button type="button" class="arrow on" aria-label="عکس بعدی" @click="move(1)"><UiIcon name="next" :size="22" /></button>
      <p class="visually-hidden" aria-live="polite">{{ stories[place.story]!.name }}، عکس {{ formatNumber(place.frame + 1) }} از {{ formatNumber(stories[place.story]!.frames.length) }}: {{ frame.caption }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.viewer { position: fixed; inset: 0; width: 100%; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: color-mix(in oklch, var(--ink), var(--black) 45%); color: var(--white); }
.viewer[open] { display: grid; place-items: center; transform-origin: var(--origin); animation: grow 0.32s var(--ease-drawer); }
.viewer:focus { outline: none; }
@keyframes grow { from { transform: scale(0.2); opacity: 0; } }
:global(html:has(.viewer[open])) { overflow: hidden; }

/* a phone: the stories are the sides of a turning cube */
.stage { --half: 50vw; position: relative; width: 100%; height: 100%; perspective: 1100px; touch-action: none; transform: translateY(var(--down)) scale(calc(1 - var(--down) / 2400px)); transition: transform 0.3s; }
.side { position: absolute; inset: 0; backface-visibility: hidden; transform: translateZ(calc(-1 * var(--half))) rotateY(calc((var(--offset) - var(--across)) * -90deg)) translateZ(var(--half)); transition: transform 0.45s cubic-bezier(0.3, 0.7, 0.2, 1), visibility 0.45s; visibility: hidden; }
.front, .dragged .side { visibility: visible; }
.dragged .stage, .dragged .side { transition: none; }
.jump { display: none; }
.controls { position: absolute; top: 24px; left: 6px; display: flex; transition: opacity 0.2s; }
.controls button { width: 44px; height: 44px; display: grid; place-items: center; }
.held .controls, .held :deep(.top), .held :deep(.bottom) { opacity: 0; }
.arrow { position: absolute; top: 50%; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.spinner { position: absolute; inset: 0; margin: auto; width: 44px; height: 44px; border: 3px solid rgb(from var(--white) r g b / 0.3); border-top-color: var(--white); border-radius: 50%; pointer-events: none; animation: spin 0.8s linear infinite; }
@keyframes spin { to { rotate: 1turn; } }

/* a wide screen: the open story in the middle, the others small on both sides */
@media (min-width: 700px) {
  .stage { --tall: min(100dvh - 40px, 900px); width: auto; height: var(--tall); aspect-ratio: 9 / 16; perspective: none; }
  /* a small one that would not fit whole beside the open one goes far outside, instead of showing a half; --out is how much of it is past the window */
  .side {
    --out: calc((0.9 + (var(--far) - 1) * 0.4) * 9 / 16 * var(--tall) + 90px + (var(--far) - 1) * 30px - 50vw);
    visibility: visible; border-radius: var(--round-l); overflow: hidden; transform: translateX(calc(-1 * var(--side) * (70% + 84px + (var(--far) - 1) * (40% + 30px) + max(0px, var(--out) * 99)))) scale(0.4);
  }
  .side.front { z-index: 1; transform: translateX(0) scale(1); }
  .jump { display: block; position: absolute; inset: 0; background: rgb(from var(--ink) r g b / 0.5); transition: background 0.2s; }
  @media (hover: hover) { .jump:hover { background: rgb(from var(--ink) r g b / 0.25); } }
  .side:not(.front) :deep(.top) { inset: 0; z-index: 1; display: grid; place-content: center; padding: 0; background: none; pointer-events: none; }
  .side:not(.front) :deep(.owner) { flex-direction: column; font-size: 38px; white-space: nowrap; }
  .side:not(.front) :deep(.owner img) { width: 150px; height: 150px; border: 6px solid var(--white); }
  .controls { z-index: 2; }
  .arrow { z-index: 2; width: 44px; height: 44px; margin-top: -20px; display: grid; place-items: center; clip-path: none; border-radius: 50%; background: rgb(from var(--white) r g b / 0.85); color: var(--ink); }
  @media (hover: hover) { .arrow:hover { background: var(--white); } }
  .back { right: -62px; }
  .on { left: -62px; }
}
</style>
