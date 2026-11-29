import {
  computed,
  DestroyRef,
  type EnvironmentProviders,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
  type Signal,
  signal,
} from '@angular/core';
import {
  type ActionState,
  autoLoadKeys,
  type BytesLike,
  createAction,
  createImzo,
  createLogin,
  createMobileProgress,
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
  type MobilePrompt,
  type MobileSessionOptions,
  type SignOptions,
  type SignResult,
} from '@imzokit/core';

export * from '@imzokit/core';

type MobileOptions = Omit<MobileSessionOptions, 'endpoints' | 'intent'>;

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

/** A read-only signal that follows any `getSnapshot`/`subscribe` source until destroy. */
function follow<T>(source: { getSnapshot(): T; subscribe(listener: () => void): () => void }) {
  const value = signal(source.getSnapshot());
  inject(DestroyRef).onDestroy(source.subscribe(() => value.set(source.getSnapshot())));
  return value.asReadonly();
}

/** ImzoKit state as a signal. Call in an injection context (constructor or field initialiser). */
export function injectImzo(): { state: Signal<ImzoSnapshot>; store: ImzoStore } {
  const store = inject(IMZO);
  return { state: follow(store), store };
}

/** Desktop keys as signals, loaded once desktop E-IMZO is ready. */
export function injectKeys(): {
  keys: Signal<readonly KeyRef[]>;
  loading: Signal<boolean>;
  refresh: () => Promise<readonly KeyRef[]>;
} {
  const { state, store } = injectImzo();
  inject(DestroyRef).onDestroy(autoLoadKeys(store));
  return {
    keys: computed(() => state().keys),
    loading: computed(() => state().keysLoading),
    refresh: () => store.refreshKeys(),
  };
}

export interface InjectedAction<A extends unknown[], T> {
  pending: Signal<boolean>;
  error: Signal<ActionState<T>['error']>;
  result: Signal<T | undefined>;
  run: (...args: A) => Promise<T>;
  reset: () => void;
}

function injectAction<A extends unknown[], T>(
  fn: (...args: A) => Promise<T>,
): InjectedAction<A, T> {
  const action = createAction(fn);
  const state = follow(action);
  return {
    pending: computed(() => state().pending),
    error: computed(() => state().error),
    result: computed(() => state().result),
    run: action.run,
    reset: action.reset,
  };
}

/** Sign with a desktop key: `readonly sign = injectSign()` then `sign.run(key, data)`. */
export function injectSign(): InjectedAction<
  [key: KeyRef, data: BytesLike, options?: SignOptions],
  SignResult
> {
  const store = inject(IMZO);
  return injectAction((key: KeyRef, data: BytesLike, options?: SignOptions) =>
    store.sign(key, data, options),
  );
}

/** Progress of a mobile session as signals. */
function injectProgress() {
  const progress = createMobileProgress();
  const state = follow(progress);
  return {
    progress,
    event: computed(() => state().event),
    prompt: computed(() => state().prompt),
  };
}

export interface InjectedMobile {
  /** QR code or deeplink to show, kept while waiting. */
  prompt: Signal<MobilePrompt | undefined>;
  /** Latest raw event. */
  event: Signal<MobileEvent | undefined>;
}

/** Mobile ID-card flow. Render `prompt()` (QR code or deeplink). */
export function injectMobileSign(): InjectedAction<
  [intent: MobileIntent, options?: MobileOptions],
  MobileDone
> &
  InjectedMobile {
  const store = inject(IMZO);
  const { progress, event, prompt } = injectProgress();
  const action = injectAction((intent: MobileIntent, options?: MobileOptions) =>
    store.mobileSign(intent, progress.onEvent, options).finally(progress.clear),
  );
  return { ...action, event, prompt };
}

/**
 * The whole login: challenge, sign (desktop key or the E-IMZO mobile app), send to your backend.
 * `result()` is your backend's JSON; `prompt()` is the QR code or deeplink to show for the app.
 */
export function injectLogin<U = unknown>(
  endpoints?: LoginEndpoints,
): InjectedAction<[target: LoginTarget, options?: LoginOptions], U> & InjectedMobile {
  const login = createLogin<U>(inject(IMZO), endpoints);
  const { progress, event, prompt } = injectProgress();
  const action = injectAction((target: LoginTarget, options?: LoginOptions) =>
    login(target, {
      ...options,
      onEvent: (e) => {
        progress.onEvent(e);
        options?.onEvent?.(e);
      },
    }).finally(progress.clear),
  );
  return { ...action, event, prompt };
}
