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
  type MobileIntent,
  type MobileProgress,
  type MobileProgressState,
  type MobileSessionOptions,
  type SignOptions,
  type SignResult,
} from '@imzokit/core';
import {
  createContext,
  createElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

export * from '@imzokit/core';

type MobileOptions = Omit<MobileSessionOptions, 'endpoints' | 'intent'>;

const ImzoContext = createContext<ImzoStore | null>(null);

export interface ImzoProviderProps {
  /** Options for a store created by the provider. */
  options?: ImzoOptions;
  /** Or pass your own store (tests, sharing with non-React code). */
  store?: ImzoStore;
  children?: ReactNode;
}

/** Creates (or receives) the store, connects on mount, unloads keys on unmount. */
export function ImzoProvider({ options, store: given, children }: ImzoProviderProps): ReactElement {
  const [store] = useState(() => given ?? createImzo(options));
  useEffect(() => {
    void store.connect();
    return () => void store.dispose();
  }, [store]);
  return createElement(ImzoContext.Provider, { value: store }, children);
}

/** The store from the nearest {@link ImzoProvider}. */
export function useImzoStore(): ImzoStore {
  const store = useContext(ImzoContext);
  if (!store) throw new Error('useImzo*: wrap your app in <ImzoProvider>');
  return store;
}

/** Current connection state; re-renders on change. */
export function useImzo(): ImzoSnapshot {
  const store = useImzoStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

/** Desktop keys, loaded once desktop E-IMZO is ready. */
export function useKeys(): {
  keys: readonly KeyRef[];
  loading: boolean;
  refresh: () => Promise<readonly KeyRef[]>;
} {
  const store = useImzoStore();
  const { keys, keysLoading } = useImzo();
  useEffect(() => autoLoadKeys(store), [store]);
  const refresh = useCallback(() => store.refreshKeys(), [store]);
  return { keys, loading: keysLoading, refresh };
}

/** Run one async action at a time and expose its state (see `createAction` in core). */
function useAction<A extends unknown[], T>(
  fn: (...args: A) => Promise<T>,
  deps: readonly unknown[],
): ActionState<T> & { run: (...args: A) => Promise<T>; reset: () => void } {
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps are the caller's
  const action = useMemo(() => createAction(fn), deps);
  const state = useSyncExternalStore(action.subscribe, action.getSnapshot, action.getSnapshot);
  return { ...state, run: action.run, reset: action.reset };
}

/** Sign with a desktop key: `const { run, pending, error, result } = useSign()`. */
export function useSign(): ActionState<SignResult> & {
  run: (key: KeyRef, data: BytesLike, options?: SignOptions) => Promise<SignResult>;
  reset: () => void;
} {
  const store = useImzoStore();
  return useAction(
    (key: KeyRef, data: BytesLike, options?: SignOptions) => store.sign(key, data, options),
    [store],
  );
}

/** Progress of a mobile session as React state. */
function useProgress(): [MobileProgress, MobileProgressState] {
  const [progress] = useState(createMobileProgress);
  const state = useSyncExternalStore(
    progress.subscribe,
    progress.getSnapshot,
    progress.getSnapshot,
  );
  return [progress, state];
}

/**
 * Mobile ID-card flow. Render `prompt` (QR code or deeplink, kept while waiting);
 * `event` is the latest raw event.
 */
export function useMobileSign(): ActionState<MobileDone> &
  MobileProgressState & {
    run: (intent: MobileIntent, options?: MobileOptions) => Promise<MobileDone>;
    reset: () => void;
  } {
  const store = useImzoStore();
  const [progress, state] = useProgress();
  const action = useAction(
    (intent: MobileIntent, options?: MobileOptions) =>
      store.mobileSign(intent, progress.onEvent, options).finally(progress.clear),
    [store, progress],
  );
  return { ...action, ...state };
}

/**
 * The whole login: challenge, sign (desktop key or the E-IMZO mobile app), send to your backend.
 * `result` is your backend's JSON; `prompt` is the QR code or deeplink to show for the app.
 *
 * @example
 * const login = useLogin<{ user: Person }>();
 * <button onClick={() => login.run(key)}>Kirish</button>
 * <button onClick={() => login.run('mobile')}>ID-karta</button>
 * {login.prompt?.type === 'qr' && <div dangerouslySetInnerHTML={{ __html: login.prompt.svg }} />}
 */
export function useLogin<U = unknown>(
  endpoints?: LoginEndpoints,
): ActionState<U> &
  MobileProgressState & {
    run: (target: LoginTarget, options?: LoginOptions) => Promise<U>;
    reset: () => void;
  } {
  const store = useImzoStore();
  const [progress, state] = useProgress();
  // Endpoints are configuration: read once per store, like the provider options.
  const [login] = useState(() => createLogin<U>(store, endpoints));
  const action = useAction(
    (target: LoginTarget, options?: LoginOptions) =>
      login(target, {
        ...options,
        onEvent: (e) => {
          progress.onEvent(e);
          options?.onEvent?.(e);
        },
      }).finally(progress.clear),
    [login, progress],
  );
  return { ...action, ...state };
}
