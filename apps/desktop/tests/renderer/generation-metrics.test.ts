// @vitest-environment jsdom
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ConversationStep } from '@moonshot-ai/app-core/conversation';

const latestConversationStep = ref<ConversationStep | undefined>();

vi.mock('@moonshot-ai/app-client/client', () => ({
  useKimiWebClient: () => ({ latestConversationStep }),
}));

import GenerationMetrics from '../../src/renderer/components/chat/GenerationMetrics.vue';

let app: App | null = null;
let host: HTMLDivElement;

function mountMetrics(): void {
  host = document.createElement('div');
  document.body.append(host);
  app = createApp({ render: () => h(GenerationMetrics) });
  app.mount(host);
}

afterEach(() => {
  app?.unmount();
  app = null;
  host.remove();
  latestConversationStep.value = undefined;
});

describe('GenerationMetrics', () => {
  it('renders the latest step speed and token usage below the composer', async () => {
    latestConversationStep.value = {
      index: 1,
      outcome: 'completed',
      started_at: '2026-12-07T00:00:00.000Z',
      ended_at: '2026-12-07T00:00:05.000Z',
      usage: { input_other: 700, input_cache_read: 1200, input_cache_creation: 100, output: 200 },
    };
    mountMetrics();
    await nextTick();
    const metrics = [...host.querySelectorAll('.generation-metrics > span')].map((element) => element.textContent);
    expect(metrics).toEqual(['40.0 tok/s', '↑ 2k', '↓ 200', 'cache 60%', '5.0s']);
  });

  it('shows generation state without inventing a speed for a running step', async () => {
    latestConversationStep.value = {
      index: 1,
      outcome: 'completed',
      started_at: '2026-12-07T00:00:00.000Z',
    };
    mountMetrics();
    await nextTick();
    expect(host.textContent).toContain('Generating…');
    expect(host.textContent).not.toContain('tok/s');
  });
});
