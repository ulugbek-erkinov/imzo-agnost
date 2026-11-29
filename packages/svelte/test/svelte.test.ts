import { mockEimzo } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { imzoStore } from '../src/index.ts';

describe('@imzokit/svelte', () => {
  it('follows the Svelte store contract', async () => {
    const imzo = imzoStore({ desktop: { transport: mockEimzo() } });
    const statuses: string[] = [];
    const stop = imzo.subscribe((s) => statuses.push(s.status));
    await imzo.store.connect();
    stop();
    expect(statuses).toEqual(['idle', 'connecting', 'ready']);
  });
});
