import { fixtures, mockEimzo } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { createApp, effectScope, nextTick } from 'vue';
import { createImzoPlugin, useImzo } from '../src/index.ts';

describe('@imzokit/vue', () => {
  it('provides the store and keeps state reactive', async () => {
    const plugin = createImzoPlugin({
      desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) },
    });
    const app = createApp({ render: () => null });
    app.use(plugin);
    const scope = effectScope();
    const { state, store } = app.runWithContext(() => scope.run(() => useImzo()))!;
    await store.connect();
    await nextTick();
    expect(state.value).toMatchObject({ status: 'ready', channel: 'desktop' });
    await store.refreshKeys();
    expect(state.value.keys).toHaveLength(1);
    scope.stop();
  });
});
