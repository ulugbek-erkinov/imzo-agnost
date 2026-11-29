import { createImzo, type ImzoOptions, type ImzoSnapshot, ImzoStore } from '@imzokit/core';

export * from '@imzokit/core';

/** Svelte store contract: `subscribe(run)` returns an unsubscribe function. */
export interface ImzoReadable {
  subscribe(run: (value: ImzoSnapshot) => void): () => void;
}

/**
 * A Svelte store (`$imzo.status` in components) that also carries the actions.
 * Works in Svelte 4 and 5 and in SvelteKit; no Svelte compiler step is needed.
 *
 * @example
 * const imzo = imzoStore({ mobile: '/frontend/mobile' });
 * onMount(() => imzo.store.connect());
 */
export function imzoStore(
  options: ImzoOptions | ImzoStore = {},
): ImzoReadable & { store: ImzoStore } {
  const store = options instanceof ImzoStore ? options : createImzo(options);
  return {
    store,
    subscribe(run) {
      run(store.getSnapshot());
      return store.subscribe(() => run(store.getSnapshot()));
    },
  };
}
