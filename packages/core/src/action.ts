import { ImzoError } from '@imzokit/protocol';

/** State of one async action; a new object on every change. */
export interface ActionState<T> {
  pending: boolean;
  error: ImzoError | undefined;
  result: T | undefined;
}

/**
 * An observable async action: `run()` it, render `getSnapshot()`. Framework adapters
 * (React, Vue, Angular, Svelte) wrap this one state machine instead of re-implementing it.
 * Only the latest `run()` updates the state, so double clicks cannot show a stale result.
 */
export interface Action<A extends unknown[], T> {
  getSnapshot(): ActionState<T>;
  subscribe(listener: () => void): () => void;
  run(...args: A): Promise<T>;
  /** Back to idle (e.g. when a dialog closes). */
  reset(): void;
}

const IDLE: ActionState<never> = { pending: false, error: undefined, result: undefined };

export function createAction<A extends unknown[], T>(fn: (...args: A) => Promise<T>): Action<A, T> {
  const listeners = new Set<() => void>();
  let state: ActionState<T> = IDLE;
  let latest = 0;
  const set = (next: ActionState<T>): void => {
    state = next;
    for (const listener of listeners) listener();
  };
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async run(...args) {
      const id = ++latest;
      set({ pending: true, error: undefined, result: undefined });
      try {
        const result = await fn(...args);
        if (id === latest) set({ pending: false, error: undefined, result });
        return result;
      } catch (cause) {
        const error = ImzoError.from(cause);
        if (id === latest) set({ pending: false, error, result: undefined });
        throw error;
      }
    },
    reset() {
      latest++;
      set(IDLE);
    },
  };
}

/** The part of ImzoStore that {@link autoLoadKeys} needs. */
interface KeySource {
  getSnapshot(): { channel: string | undefined };
  subscribe(listener: () => void): () => void;
  refreshKeys(): Promise<unknown>;
}

/**
 * Load desktop keys once, as soon as desktop E-IMZO is the channel. Returns the unsubscribe
 * function. Every framework's `useKeys` uses this, so they behave the same.
 */
export function autoLoadKeys(store: KeySource): () => void {
  let requested = false;
  const check = (): void => {
    if (requested || store.getSnapshot().channel !== 'desktop') return;
    requested = true;
    void store.refreshKeys().catch(() => undefined);
  };
  const unsubscribe = store.subscribe(check);
  check();
  return unsubscribe;
}
