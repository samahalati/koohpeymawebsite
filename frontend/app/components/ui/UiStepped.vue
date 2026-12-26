<script setup lang="ts">
/** A background panel whose top steps down on the right: `lower` is the width of the low part, `drop` its depth, both as CSS lengths. */
defineProps<{ lower: string, drop: string }>()
</script>

<template>
  <div class="stepped" :style="{ '--low': lower, '--deep': drop }"><i /></div>
</template>

<style scoped>
/* two blocks and the hollow corner between them; no measuring in a script, so the shape is right from the first paint and at every size */
.stepped { --round: calc(46 * var(--f)); position: absolute; inset: 0; z-index: -1; }
.stepped::before, .stepped::after { content: ''; position: absolute; inset: 0; background: var(--tint); border-radius: var(--round); }
.stepped::before { right: var(--low); border-bottom-right-radius: 0; }
.stepped::after { top: var(--deep); border-top-left-radius: 0; }
i { position: absolute; top: calc(var(--deep) - var(--round)); right: calc(var(--low) - var(--round)); width: var(--round); height: var(--round); background: radial-gradient(circle at 100% 0, transparent calc(var(--round) - 0.5px), var(--tint) var(--round)); }
</style>
