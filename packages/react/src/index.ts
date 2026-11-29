import {
  createImzo,
  type ImzoError,
  type ImzoOptions,
  type ImzoSnapshot,
  type ImzoStore,
  isImzoError,
  type KeyRef,
  type MobileDone,
  type MobileEvent,
  type MobileIntent,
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
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

export * from '@imzokit/core';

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
  const { channel, keys, keysLoading } = useImzo();
  const requested = useRef(false);
  useEffect(() => {
    if (channel === 'desktop' && !requested.current) {
      requested.current = true;
      void store.refreshKeys().catch(() => undefined);
    }
  }, [channel, store]);
  const refresh = useCallback(() => store.refreshKeys(), [store]);
  return { keys, loading: keysLoading, refresh };
}

interface AsyncState<T> {
  pending: boolean;
  error: ImzoError | undefined;
  result: T | undefined;
}

/** Run one async action at a time and expose its state. */
function useAction<A extends unknown[], T>(
  action: (...args: A) => Promise<T>,
): AsyncState<T> & { run: (...args: A) => Promise<T> } {
  const [state, setState] = useState<AsyncState<T>>({
    pending: false,
    error: undefined,
    result: undefined,
  });
  const run = useCallback(
    async (...args: A): Promise<T> => {
      setState({ pending: true, error: undefined, result: undefined });
      try {
        const result = await action(...args);
        setState({ pending: false, error: undefined, result });
        return result;
      } catch (error) {
        setState({
          pending: false,
          error: isImzoError(error) ? error : undefined,
          result: undefined,
        });
        throw error;
      }
    },
    [action],
  );
  return { ...state, run };
}

/** Sign with a desktop key: `const { run, pending, error, result } = useSign()`. */
export function useSign(): AsyncState<SignResult> & {
  run: (
    key: KeyRef,
    data: Parameters<ImzoStore['sign']>[1],
    options?: Parameters<ImzoStore['sign']>[2],
  ) => Promise<SignResult>;
} {
  const store = useImzoStore();
  const sign = useCallback(
    (...args: Parameters<ImzoStore['sign']>) => store.sign(...args),
    [store],
  );
  return useAction(sign);
}

/** Mobile ID-card flow; `event` holds the latest QR / deeplink / waiting event to render. */
export function useMobileSign(): AsyncState<MobileDone> & {
  event: MobileEvent | undefined;
  run: (
    intent: MobileIntent,
    options?: Parameters<ImzoStore['mobileSign']>[2],
  ) => Promise<MobileDone>;
} {
  const store = useImzoStore();
  const [event, setEvent] = useState<MobileEvent>();
  const start = useCallback(
    (intent: MobileIntent, options?: Parameters<ImzoStore['mobileSign']>[2]) =>
      store.mobileSign(intent, setEvent, options),
    [store],
  );
  return { ...useAction(start), event };
}
