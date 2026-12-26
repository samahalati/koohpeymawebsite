<script setup lang="ts">
import type { ModelStage, SpinStage } from '#components'
import { prepareSpin, SPIN } from '~/panel/photos'

/** How a product becomes 3D: photos taken all the way round it, or a model from a scanning app. */
export interface Turn { spin: string[], frames: File[] | null, modelUrl: string | null, model: File | null }

const turn = defineModel<Turn>({ required: true })
const way = ref<'photos' | 'model'>(turn.value.modelUrl ? 'model' : 'photos')
const WAYS = [{ value: 'photos', label: 'با عکس دورتادور' }, { value: 'model', label: 'با فایل GLB' }] as const
const progress = ref<number | null>(null), message = ref('')

/** Do the slow part, and keep its refusal next to the button that started it. */
async function work(action: () => Promise<void>) {
  progress.value = 0
  message.value = ''
  try { await action() }
  catch (error) { message.value = (error as Error).message }
  finally { progress.value = null }
}
const takePhotos = (files: File[]) => work(async () => {
  const frames = await prepareSpin(files, (done) => { progress.value = done })
  turn.value = { ...turn.value, frames, spin: frames.map(localUrl) }
})
const takeModel = ([file]: File[]) => work(async () => {
  const url = localUrl(file!)
  const { loadModel } = await import('~/three/models')
  // opening it here finds a broken or unsupported file before a customer does
  await loadModel(url).catch(() => { throw new Error('این مدل باز نشد. از برنامهٔ اسکن خروجی GLB بدون فشرده‌سازی Draco بگیر.') })
  turn.value = { ...turn.value, model: file!, modelUrl: url }
})
function reverse() {
  const { frames, spin } = turn.value
  turn.value = { ...turn.value, frames: frames!.toReversed(), spin: spin.toReversed() }
}
const dropPhotos = () => { turn.value = { ...turn.value, frames: [], spin: [] } }
const dropModel = () => { turn.value = { ...turn.value, model: null, modelUrl: null } }
</script>

<template>
  <div class="turn">
    <PanelSegments v-model="way" :options="WAYS" label="راه سه‌بعدی کردن" />
    <div class="columns">
      <div class="view">
        <template v-if="way === 'photos' && turn.spin.length">
          <SpinStage class="stage" :frames="turn.spin" label="پیش‌نمایش چرخش" />
          <p>{{ formatNumber(turn.spin.length) }} عکس</p>
          <div class="tools">
            <button v-if="turn.frames" type="button" @click="reverse"><UiIcon name="turn" :size="18" />برعکس کردن جهت</button>
            <button type="button" class="gone" @click="dropPhotos"><UiIcon name="trash" :size="17" />برداشتن</button>
          </div>
        </template>
        <template v-else-if="way === 'model' && turn.modelUrl">
          <ModelStage :key="turn.modelUrl" class="stage" :model="turn.modelUrl" label="پیش‌نمایش مدل" />
          <div class="tools"><button type="button" class="gone" @click="dropModel"><UiIcon name="trash" :size="17" />برداشتن</button></div>
        </template>
        <DropZone v-else-if="way === 'photos'" title="انتخاب همهٔ عکس‌های یک دور" :hint="`${formatNumber(SPIN.fewest)} تا ${formatNumber(SPIN.most)} عکس، همه با هم`" accept="image/*" multiple :disabled="progress !== null" @files="takePhotos" />
        <DropZone v-else title="انتخاب فایل GLB" hint="حداکثر ۴۰ مگابایت؛ زیر ۵ مگابایت سریع‌تر باز می‌شود" accept=".glb,model/gltf-binary" :disabled="progress !== null" @files="takeModel" />
        <progress v-if="progress !== null" :value="progress || undefined" aria-label="آماده کردن" />
        <p v-if="message" class="error" role="alert">{{ message }}</p>
      </div>

      <ol v-if="way === 'photos'" class="guide">
        <li>کالا را روی یک صفحهٔ گردان یا چهارپایه بگذار؛ پشتش دیوار یا پارچهٔ سفید باشد.</li>
        <li>گوشی را روی پایه ثابت کن. زوم و نور تا آخر عوض نشود.</li>
        <li>کالا را هر بار کمی بچرخان و یک عکس بگیر. ۲۴ تا ۳۶ عکس برای یک دور کامل خوب است.</li>
        <li>همه را یک‌جا انتخاب کن. زمینهٔ سفید خودکار پاک می‌شود و ترتیب از روی نام فایل‌هاست.</li>
      </ol>
      <ol v-else class="guide">
        <li>با یک برنامهٔ اسکن سه‌بعدی گوشی، مثل KIRI Engine یا Polycam، دور کالا بچرخ و اسکن بگیر.</li>
        <li>خروجی را با قالب GLB ذخیره کن. بعضی برنامه‌ها برای خروجی گرفتن اشتراک می‌خواهند.</li>
        <li>فایل را اینجا بگذار و پیش‌نمایش را بچرخان. اگر درست بود، ذخیره کن.</li>
      </ol>
    </div>
    <p v-if="turn.spin.length && turn.modelUrl" class="both">هر دو را گذاشته‌ای؛ مشتری مدل GLB را می‌بیند.</p>
  </div>
</template>

<style scoped>
.turn { display: grid; justify-items: start; gap: 18px; }
.columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 26px; width: 100%; }
.view { display: grid; align-content: start; gap: 8px; min-width: 0; }
.stage { height: 300px; border-radius: var(--round-s); background: var(--tint); }
.view p { font-size: var(--size-s); color: var(--muted); }
.view .error { color: var(--danger); }
.tools { display: flex; flex-wrap: wrap; gap: 8px; }
.tools button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 4px 16px; border-radius: var(--round-control); background: #fff; font-size: var(--size-s); font-weight: 600; }
@media (hover: hover) { .tools button:hover { background: var(--tint); } }
.gone { color: var(--danger); }
progress { width: 100%; height: 8px; accent-color: var(--brand); }
.guide { display: grid; align-content: start; gap: 12px; counter-reset: step; font-size: var(--size-m); }
.guide li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; counter-increment: step; }
.guide li::before { content: counter(step, persian); height: 30px; display: grid; place-items: center; border-radius: 50%; background: var(--tint); font-size: var(--size-s); font-weight: 700; }
.both { padding: 8px 16px; border-radius: var(--round-s); background: var(--accent-tint); font-size: var(--size-s); }
@media (max-width: 760px) { .columns { grid-template-columns: minmax(0, 1fr); } }
</style>
