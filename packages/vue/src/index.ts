import { createImzo, type ImzoOptions, type ImzoSnapshot, type ImzoStore } from '@imzokit/core';
import {
  type App,
  type InjectionKey,
  inject,
  onScopeDispose,
  type Plugin,
  type ShallowRef,
  shallowReadonly,
  shallowRef,
} from 'vue';

export * from '@imzokit/core';

export const IMZO_KEY: InjectionKey<ImzoStore> = Symbol('imzokit');

/**
 * `app.use(createImzoPlugin({ mobile: '/frontend/mobile' }))`
 * Creates the store, connects, and provides it to every component.
 */
export function createImzoPlugin(
  options: ImzoOptions | ImzoStore = {},
): Plugin & { store: ImzoStore } {
  const store = 'getSnapshot' in options ? options : createImzo(options);
  return {
    store,
    install(app: App) {
      app.provide(IMZO_KEY, store);
      void store.connect();
      app.onUnmount(() => void store.dispose());
    },
  };
}

/** Reactive ImzoKit state plus the store's actions. Call inside `setup()`. */
export function useImzo(): { state: Readonly<ShallowRef<ImzoSnapshot>>; store: ImzoStore } {
  const store = inject(IMZO_KEY);
  if (!store) throw new Error('useImzo: install createImzoPlugin() first');
  const state = shallowRef(store.getSnapshot());
  onScopeDispose(store.subscribe(() => (state.value = store.getSnapshot())));
  return { state: shallowReadonly(state), store };
}
