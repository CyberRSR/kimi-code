<script setup lang="ts">
import { computed } from 'vue';
import { useKimiWebClient } from '@moonshot-ai/app-client/client';
import { formatStepMs, formatTokens, requestCacheHitRate, requestInputTotal, stepTps } from '@moonshot-ai/app-core/lib';

const client = useKimiWebClient();
const step = client.latestConversationStep;
const usage = computed(() => step.value?.usage);
const tps = computed(() => step.value === undefined ? undefined : stepTps(step.value));
const input = computed(() => usage.value === undefined ? undefined : requestInputTotal(usage.value));
const cache = computed(() => usage.value === undefined ? undefined : requestCacheHitRate(usage.value));
const elapsed = computed(() => {
  if (step.value?.ended_at === undefined) return undefined;
  return formatStepMs(Date.parse(step.value.ended_at) - Date.parse(step.value.started_at));
});
</script>

<template>
  <div v-if="step" class="generation-metrics" role="status" aria-live="off">
    <span v-if="tps !== undefined" class="metric-speed">{{ tps.toFixed(1) }} tok/s</span>
    <span v-else class="metric-pending">Generating…</span>
    <span v-if="usage">↑ {{ formatTokens(input!) }}</span>
    <span v-if="usage">↓ {{ formatTokens(usage.output) }}</span>
    <span v-if="cache !== undefined">cache {{ cache }}%</span>
    <span v-if="elapsed">{{ elapsed }}</span>
  </div>
</template>

<style scoped>
.generation-metrics {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 22px;
  padding: 2px var(--space-4) 0;
  overflow: hidden;
  color: var(--color-text-faint);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 18px;
  white-space: nowrap;
  user-select: none;
}

.generation-metrics > span {
  flex: none;
}

.metric-speed {
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.metric-pending {
  color: var(--color-text-muted);
}

@media (max-width: 640px) {
  .generation-metrics {
    gap: var(--space-2);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .generation-metrics::-webkit-scrollbar {
    display: none;
  }
}
</style>
