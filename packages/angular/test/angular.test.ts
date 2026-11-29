import {
  createEnvironmentInjector,
  type EnvironmentInjector,
  Injector,
  runInInjectionContext,
} from '@angular/core';
import { mockEimzo } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { injectImzo, provideImzo } from '../src/index.ts';

describe('@imzokit/angular', () => {
  it('provides a connected store and exposes state as a signal', async () => {
    const root = createEnvironmentInjector([], Injector.NULL as unknown as EnvironmentInjector);
    const injector = createEnvironmentInjector(
      [provideImzo({ desktop: { transport: mockEimzo() } })],
      root,
    );
    const { state, store } = runInInjectionContext(injector, () => injectImzo());
    await store.connect();
    expect(state()).toMatchObject({ status: 'ready', channel: 'desktop' });
    injector.destroy();
  });
});
