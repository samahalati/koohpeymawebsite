<script setup lang="ts">
import { inMillions, moveEnd, type Span } from '~/utils/range'

/** A price filter: a line with two handles, from one amount to another. The list follows when a handle is let go. */
const { label, min, max, step, chosen } = defineProps<{ label: string, min: number, max: number, step: number, chosen: Span }>()
const emit = defineEmits<{ pick: [span: Span] }>()

const line = useTemplateRef<HTMLElement>('line')
const start = () => ({ from: Math.max(min, Math.min(chosen.from ?? min, max - step)), to: Math.min(max, Math.max(chosen.to ?? max, min + step)) })
const span = ref(start())
watch(() => [chosen.from, chosen.to, min, max], () => { span.value = start() })

const isOn = computed(() => !!(chosen.from || chosen.to))
const says = computed(() => {
  const { from, to } = chosen
  if (from && to) return `${inMillions(from)} تا ${inMillions(to)} میلیون`
  return from ? `از ${inMillions(from)} میلیون` : to ? `تا ${inMillions(to)} میلیون` : label
})
const share = (value: number) => (value - min) / (max - min)

function slide(end: 'from' | 'to', event: Event) {
  const handle = event.target as HTMLInputElement
  span.value = moveEnd(end, Number(handle.value), span.value, step)
  handle.value = String(span.value[end])
}
const settle = () => emit('pick', { from: span.value.from > min ? span.value.from : undefined, to: span.value.to < max ? span.value.to : undefined })
/** A press on the line itself brings the nearer handle there. */
function press(event: PointerEvent) {
  const { right, width } = line.value!.getBoundingClientRect(), { from, to } = span.value
  const value = Math.min(max, Math.max(min, Math.round((min + (right - event.clientX) / width * (max - min)) / step) * step))
  span.value = moveEnd(Math.abs(value - from) < Math.abs(value - to) ? 'from' : 'to', value, span.value, step)
  settle()
}
</script>

<template>
  <UiPop :label="label" :says="says" :is-on="isOn" :name="isOn ? `${label}: ${says}` : label">
    <div class="range">
      <p><span>از <b>{{ formatNumber(span.from) }}</b></span><span>تا <b>{{ formatNumber(span.to) }}</b> تومان</span></p>
      <div class="slider" :style="{ '--from': share(span.from), '--to': share(span.to) }" @pointerdown.self="press">
        <i ref="line" />
        <input type="range" :min="min" :max="max" :step="step" :value="span.from" aria-label="از" :aria-valuetext="`${formatNumber(span.from)} تومان`" :class="{ above: share(span.from) > 0.5 }" @input="slide('from', $event)" @change="settle">
        <input type="range" :min="min" :max="max" :step="step" :value="span.to" aria-label="تا" :aria-valuetext="`${formatNumber(span.to)} تومان`" @input="slide('to', $event)" @change="settle">
      </div>
      <button v-if="isOn" type="button" class="link" @click="$emit('pick', {})">هر قیمتی</button>
    </div>
  </UiPop>
</template>

<style scoped>
.range { --knob: 24px; display: grid; gap: 4px; width: min(300px, 100vw - 44px); padding: 8px 12px; }
p { display: flex; justify-content: space-between; gap: 12px; white-space: nowrap; color: var(--muted); }
b { color: var(--ink); }
/* both handles stand on one line; the inputs over it let everything through but their handles */
.slider { position: relative; height: 44px; cursor: pointer; touch-action: pan-y; }
i { position: absolute; inset: calc(50% - 2px) calc(var(--knob) / 2); height: 4px; border-radius: 2px; background: var(--line); pointer-events: none; }
i::after { content: ''; position: absolute; inset-block: 0; right: calc(var(--from) * 100%); left: calc((1 - var(--to)) * 100%); border-radius: 2px; background: var(--brand); }
input { appearance: none; position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; background: none; pointer-events: none; }
.above { z-index: 1; }
input:focus-visible { outline: 0; }
input::-webkit-slider-runnable-track { height: 44px; background: none; }
input::-webkit-slider-thumb { appearance: none; width: var(--knob); height: var(--knob); margin-top: 8px; border: 3px solid var(--white); border-radius: 50%; background: var(--brand); outline: 1px solid var(--edge-field); pointer-events: auto; cursor: grab; touch-action: none; }
input::-moz-range-track { background: none; }
input::-moz-range-thumb { box-sizing: border-box; width: var(--knob); height: var(--knob); border: 3px solid var(--white); border-radius: 50%; background: var(--brand); outline: 1px solid var(--edge-field); pointer-events: auto; cursor: grab; touch-action: none; }
input:focus-visible::-webkit-slider-thumb { outline: var(--frame); outline-offset: 1px; }
input:focus-visible::-moz-range-thumb { outline: var(--frame); outline-offset: 1px; }
.link { justify-self: start; font-size: var(--size-s); margin-inline: -12px; }
</style>
