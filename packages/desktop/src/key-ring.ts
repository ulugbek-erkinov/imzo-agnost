import type { SendOptions } from '@imzokit/transport';
import type { KeyHandle } from './key-handle.ts';
import { type KeyRef, keyRefId } from './key-ref.ts';
import type { KeyStore } from './key-store.ts';

/**
 * Page-lifetime cache of loaded keys. Reusing one handle per key keeps E-IMZO's password memory
 * working (a new `load_key` would ask again). Lives in memory only and never touches storage.
 * Disposed automatically on `pagehide` in browsers.
 */
export class KeyRing implements AsyncDisposable {
  readonly #store: KeyStore;
  readonly #handles = new Map<string, Promise<KeyHandle>>();
  readonly #onPageHide = (): void => void this.clear();

  constructor(store: KeyStore, options: { disposeOnPageHide?: boolean } = {}) {
    this.#store = store;
    if ((options.disposeOnPageHide ?? true) && typeof globalThis.addEventListener === 'function') {
      globalThis.addEventListener('pagehide', this.#onPageHide);
    }
  }

  /** The loaded handle for this key, loading it on first use. Concurrent calls share one load. */
  get(ref: KeyRef, options?: SendOptions): Promise<KeyHandle> {
    const id = keyRefId(ref);
    let handle = this.#handles.get(id);
    if (!handle) {
      handle = this.#store.load(ref, options);
      this.#handles.set(id, handle);
      handle.catch(() => this.#handles.delete(id));
    }
    return handle;
  }

  /** Unload one key. */
  async release(ref: KeyRef): Promise<void> {
    const id = keyRefId(ref);
    const handle = this.#handles.get(id);
    this.#handles.delete(id);
    await (await handle?.catch(() => undefined))?.unload();
  }

  /** Unload every key, e.g. on logout. */
  async clear(): Promise<void> {
    const handles = [...this.#handles.values()];
    this.#handles.clear();
    await Promise.all(handles.map(async (h) => (await h.catch(() => undefined))?.unload()));
  }

  get size(): number {
    return this.#handles.size;
  }

  async [Symbol.asyncDispose](): Promise<void> {
    if (typeof globalThis.removeEventListener === 'function')
      globalThis.removeEventListener('pagehide', this.#onPageHide);
    await this.clear();
  }
}
