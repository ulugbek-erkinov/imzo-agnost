import type { MobileEvent } from '@imzokit/mobile';

/** What to show while the E-IMZO app signs: the QR code or deeplink, plus time left. */
export type MobilePrompt = Extract<MobileEvent, { type: 'qr' | 'deeplink' }> & {
  /** Milliseconds until the session expires, updated on every poll. */
  remainingMs: number | undefined;
};

/**
 * Fold mobile events into the prompt to render. `waiting` events arrive right after the QR
 * and on every poll; they update the countdown instead of replacing the QR.
 */
export function nextPrompt(
  prompt: MobilePrompt | undefined,
  event: MobileEvent,
): MobilePrompt | undefined {
  switch (event.type) {
    case 'qr':
    case 'deeplink':
      return { ...event, remainingMs: undefined };
    case 'waiting':
      return prompt && { ...prompt, remainingMs: event.remainingMs };
    case 'done':
      return undefined;
    default:
      return prompt;
  }
}

export interface MobileProgressState {
  /** Latest raw event. */
  event: MobileEvent | undefined;
  /** QR code or deeplink to show, kept while waiting; undefined when nothing to show. */
  prompt: MobilePrompt | undefined;
}

/** Observable progress of one mobile session, shared by every framework adapter. */
export interface MobileProgress {
  getSnapshot(): MobileProgressState;
  subscribe(listener: () => void): () => void;
  /** Pass as `onEvent` to `mobileSign` / `createLogin`. */
  onEvent(event: MobileEvent): void;
  /** Hide the prompt (call when the session ends, successfully or not). */
  clear(): void;
}

export function createMobileProgress(): MobileProgress {
  const listeners = new Set<() => void>();
  let state: MobileProgressState = { event: undefined, prompt: undefined };
  const set = (next: MobileProgressState): void => {
    state = next;
    for (const listener of listeners) listener();
  };
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    onEvent: (event) => set({ event, prompt: nextPrompt(state.prompt, event) }),
    clear: () => set({ ...state, prompt: undefined }),
  };
}
