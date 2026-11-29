import {
  DestroyRef,
  type EnvironmentProviders,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
  type Signal,
  signal,
} from '@angular/core';
import { createImzo, type ImzoOptions, type ImzoSnapshot, type ImzoStore } from '@imzokit/core';

export * from '@imzokit/core';

export const IMZO: InjectionToken<ImzoStore> = new InjectionToken<ImzoStore>('imzokit');

/**
 * `bootstrapApplication(App, { providers: [provideImzo({ mobile: '/frontend/mobile' })] })`
 * No decorators: works without the Angular compiler for this package, and without zone.js.
 */
export function provideImzo(options: ImzoOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: IMZO,
      useFactory: () => {
        const store = createImzo(options);
        void store.connect();
        inject(DestroyRef).onDestroy(() => void store.dispose());
        return store;
      },
    },
  ]);
}

/** ImzoKit state as a signal. Call in an injection context (constructor or field initialiser). */
export function injectImzo(): { state: Signal<ImzoSnapshot>; store: ImzoStore } {
  const store = inject(IMZO);
  const state = signal(store.getSnapshot());
  inject(DestroyRef).onDestroy(store.subscribe(() => state.set(store.getSnapshot())));
  return { state: state.asReadonly(), store };
}
