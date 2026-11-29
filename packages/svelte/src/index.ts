import {
  type Action,
  type ActionState,
  autoLoadKeys,
  type BytesLike,
  createAction,
  createImzo,
  createLogin,
  createMobileProgress,
  type ImzoOptions,
  type ImzoSnapshot,
  ImzoStore,
  type KeyRef,
  type LoginEndpoints,
  type LoginOptions,
  type LoginTarget,
  type MobileDone,
  type MobileEvent,
  type MobileIntent,
  type MobileProgress,
  type MobileProgressState,
  type MobilePrompt,
  type MobileSessionOptions,
  type SignOptions,
  type SignResult,
} from '@imzokit/core';

export * from '@imzokit/core';

type MobileOptions = Omit<MobileSessionOptions, 'endpoints' | 'intent'>;

/** Svelte store contract: `subscribe(run)` returns an unsubscribe function. */
export interface Readable<T> {
  subscribe(run: (value: T) => void): () => void;
}

/** Any `getSnapshot`/`subscribe` source as a Svelte store. */
function readable<T>(source: {
  getSnapshot(): T;
  subscribe(listener: () => void): () => void;
}): Readable<T> {
  return {
    subscribe(run) {
      run(source.getSnapshot());
      return source.subscribe(() => run(source.getSnapshot()));
    },
  };
}

export type ImzoReadable = Readable<ImzoSnapshot>;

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
  return { store, ...readable(store) };
}

/** Desktop keys (`$keys`), loaded on first subscription once desktop E-IMZO is ready. */
export function keysStore(store: ImzoStore): Readable<readonly KeyRef[]> & {
  refresh: () => Promise<readonly KeyRef[]>;
} {
  const state = readable(store);
  return {
    subscribe(run) {
      const stopLoading = autoLoadKeys(store);
      const stop = state.subscribe((s) => run(s.keys));
      return () => {
        stopLoading();
        stop();
      };
    },
    refresh: () => store.refreshKeys(),
  };
}

/** `$action.pending`, `$action.result`, `$action.error`, plus `action.run(...)`. */
export type ActionStore<A extends unknown[], T> = Readable<ActionState<T>> &
  Pick<Action<A, T>, 'run' | 'reset'>;

const actionStore = <A extends unknown[], T>(action: Action<A, T>): ActionStore<A, T> => ({
  ...readable(action),
  run: action.run,
  reset: action.reset,
});

/** Sign with a desktop key: `sign.run(key, data)`, render `$sign.pending`. */
export function signStore(
  store: ImzoStore,
): ActionStore<[key: KeyRef, data: BytesLike, options?: SignOptions], SignResult> {
  return actionStore(
    createAction((key: KeyRef, data: BytesLike, options?: SignOptions) =>
      store.sign(key, data, options),
    ),
  );
}

/** Mobile progress stores: `$prompt` (QR code or deeplink, kept while waiting), `$event`. */
export interface MobileStores {
  prompt: Readable<MobilePrompt | undefined>;
  event: Readable<MobileEvent | undefined>;
}

function progressStores(progress: MobileProgress): MobileStores {
  const state = readable(progress);
  const pick = <K extends keyof MobileProgressState>(key: K): Readable<MobileProgressState[K]> => ({
    subscribe: (run) => state.subscribe((s) => run(s[key])),
  });
  return { prompt: pick('prompt'), event: pick('event') };
}

/** Mobile ID-card flow: `mobile.run({ auth: true })`, render `$prompt`. */
export function mobileSignStore(
  store: ImzoStore,
): ActionStore<[intent: MobileIntent, options?: MobileOptions], MobileDone> & MobileStores {
  const progress = createMobileProgress();
  const action = createAction((intent: MobileIntent, options?: MobileOptions) =>
    store.mobileSign(intent, progress.onEvent, options).finally(progress.clear),
  );
  return { ...actionStore(action), ...progressStores(progress) };
}

/**
 * The whole login: challenge, sign (desktop key or the E-IMZO mobile app), send to your backend.
 * `$login.result` is your backend's JSON; `$prompt` is the QR code or deeplink to show.
 */
export function loginStore<U = unknown>(
  store: ImzoStore,
  endpoints?: LoginEndpoints,
): ActionStore<[target: LoginTarget, options?: LoginOptions], U> & MobileStores {
  const login = createLogin<U>(store, endpoints);
  const progress = createMobileProgress();
  const action = createAction((target: LoginTarget, options?: LoginOptions) =>
    login(target, {
      ...options,
      onEvent: (e) => {
        progress.onEvent(e);
        options?.onEvent?.(e);
      },
    }).finally(progress.clear),
  );
  return { ...actionStore(action), ...progressStores(progress) };
}
