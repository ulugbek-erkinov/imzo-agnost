import {
  type ActionState,
  autoLoadKeys,
  type BytesLike,
  createAction,
  createImzo,
  createLogin,
  type ImzoOptions,
  type ImzoSnapshot,
  type ImzoStore,
  type KeyRef,
  type LoginEndpoints,
  type LoginOptions,
  type LoginTarget,
  type MobileDone,
  type MobileEvent,
  type MobileIntent,
  type MobileSessionOptions,
  type SignOptions,
  type SignResult,
} from '@imzokit/core';
import {
  type App,
  type ComputedRef,
  computed,
  type InjectionKey,
  inject,
  onScopeDispose,
  type Plugin,
  type ShallowRef,
  shallowReadonly,
  shallowRef,
} from 'vue';

export * from '@imzokit/core';

type MobileOptions = Omit<MobileSessionOptions, 'endpoints' | 'intent'>;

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

/** The store provided by {@link createImzoPlugin}. Call inside `setup()`. */
export function useImzoStore(): ImzoStore {
  const store = inject(IMZO_KEY);
  if (!store) throw new Error('useImzo*: install createImzoPlugin() first');
  return store;
}

/** A read-only ref that follows any `getSnapshot`/`subscribe` source until the scope ends. */
function follow<T>(source: { getSnapshot(): T; subscribe(listener: () => void): () => void }) {
  const value = shallowRef(source.getSnapshot());
  onScopeDispose(source.subscribe(() => (value.value = source.getSnapshot())));
  return shallowReadonly(value);
}

/** Reactive ImzoKit state plus the store's actions. Call inside `setup()`. */
export function useImzo(): { state: Readonly<ShallowRef<ImzoSnapshot>>; store: ImzoStore } {
  const store = useImzoStore();
  return { state: follow(store), store };
}

/** Desktop keys, loaded once desktop E-IMZO is ready. */
export function useKeys(): {
  keys: ComputedRef<readonly KeyRef[]>;
  loading: ComputedRef<boolean>;
  refresh: () => Promise<readonly KeyRef[]>;
} {
  const { state, store } = useImzo();
  onScopeDispose(autoLoadKeys(store));
  return {
    keys: computed(() => state.value.keys),
    loading: computed(() => state.value.keysLoading),
    refresh: () => store.refreshKeys(),
  };
}

export interface UseAction<A extends unknown[], T> {
  pending: ComputedRef<boolean>;
  error: ComputedRef<ActionState<T>['error']>;
  result: ComputedRef<T | undefined>;
  run: (...args: A) => Promise<T>;
  reset: () => void;
}

function useAction<A extends unknown[], T>(fn: (...args: A) => Promise<T>): UseAction<A, T> {
  const action = createAction(fn);
  const state = follow(action);
  return {
    pending: computed(() => state.value.pending),
    error: computed(() => state.value.error),
    result: computed(() => state.value.result),
    run: action.run,
    reset: action.reset,
  };
}

/** Sign with a desktop key: `const { run, pending, error, result } = useSign()`. */
export function useSign(): UseAction<
  [key: KeyRef, data: BytesLike, options?: SignOptions],
  SignResult
> {
  const store = useImzoStore();
  return useAction((key: KeyRef, data: BytesLike, options?: SignOptions) =>
    store.sign(key, data, options),
  );
}

/** Mobile ID-card flow; `event` holds the latest QR / deeplink / waiting event to render. */
export function useMobileSign(): UseAction<
  [intent: MobileIntent, options?: MobileOptions],
  MobileDone
> & {
  event: Readonly<ShallowRef<MobileEvent | undefined>>;
} {
  const store = useImzoStore();
  const event = shallowRef<MobileEvent>();
  const action = useAction((intent: MobileIntent, options?: MobileOptions) =>
    store.mobileSign(intent, (e) => (event.value = e), options),
  );
  return { ...action, event: shallowReadonly(event) };
}

/**
 * The whole login: challenge, sign (desktop key or the E-IMZO mobile app), send to your backend.
 * `result` is your backend's JSON; `event` is the latest mobile QR / deeplink / waiting event.
 *
 * @example
 * const login = useLogin<{ user: Person }>();
 * // <button @click="login.run(key)">Kirish</button>
 * // <div v-if="login.event.value?.type === 'qr'" v-html="login.event.value.svg" />
 */
export function useLogin<U = unknown>(
  endpoints?: LoginEndpoints,
): UseAction<[target: LoginTarget, options?: LoginOptions], U> & {
  event: Readonly<ShallowRef<MobileEvent | undefined>>;
} {
  const login = createLogin<U>(useImzoStore(), endpoints);
  const event = shallowRef<MobileEvent>();
  const action = useAction((target: LoginTarget, options?: LoginOptions) =>
    login(target, {
      ...options,
      onEvent: (e) => {
        event.value = e;
        options?.onEvent?.(e);
      },
    }),
  );
  return { ...action, event: shallowReadonly(event) };
}
