import {
  type DesktopClient,
  type DesktopOptions,
  type KeyRef,
  type ListKeysOptions,
  probeDesktop,
  type SignOptions,
  type SignResult,
} from '@imzokit/desktop';
import type { BytesLike } from '@imzokit/gost';
import {
  isMobileDevice,
  type MobileDone,
  type MobileEndpoints,
  type MobileEvent,
  type MobileIntent,
  type MobileSessionOptions,
  mobileSign,
} from '@imzokit/mobile';
import { ImzoError } from '@imzokit/protocol';

export type Channel = 'desktop' | 'mobile';

/** Why desktop signing is (not) available. Drives the "install E-IMZO" / "allow access" screens. */
export type DesktopStatus =
  | 'unknown'
  | 'ready'
  | 'not-installed'
  | 'permission-denied'
  | 'outdated'
  | 'api-key-rejected'
  | 'skipped'
  | 'error';

/** Immutable snapshot; a new object on every change (works with useSyncExternalStore and signals). */
export interface ImzoSnapshot {
  status: 'idle' | 'connecting' | 'ready' | 'unavailable';
  /** Channel that will be used for signing. */
  channel: Channel | undefined;
  desktop: DesktopStatus;
  /** E-IMZO version, when connected. */
  version: string | undefined;
  keys: readonly KeyRef[];
  keysLoading: boolean;
  error: ImzoError | undefined;
}

export interface ImzoOptions {
  /** Desktop E-IMZO settings, or `false` to never use it. */
  desktop?: DesktopOptions | false;
  /** Your proxy to `/frontend/mobile`, or `false` to disable the ID-card flow. */
  mobile?: MobileEndpoints | string | false;
  /** Use the mobile flow on phones without probing desktop. Default true. */
  mobileFirstOnPhones?: boolean;
}

const INITIAL: ImzoSnapshot = {
  status: 'idle',
  channel: undefined,
  desktop: 'unknown',
  version: undefined,
  keys: [],
  keysLoading: false,
  error: undefined,
};

/** Framework-neutral ImzoKit state. Every UI adapter is a thin wrapper around this class. */
export class ImzoStore {
  readonly #options: ImzoOptions;
  readonly #listeners = new Set<() => void>();
  #snapshot: ImzoSnapshot = INITIAL;
  #client: DesktopClient | undefined;
  #connecting: Promise<ImzoSnapshot> | undefined;

  constructor(options: ImzoOptions = {}) {
    this.#options = options;
  }

  getSnapshot = (): ImzoSnapshot => this.#snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  #set(patch: Partial<ImzoSnapshot>): void {
    this.#snapshot = { ...this.#snapshot, ...patch };
    for (const listener of this.#listeners) listener();
  }

  /** The connected desktop client, if any. */
  get desktop(): DesktopClient | undefined {
    return this.#client;
  }

  /** Pick a channel. Safe to call many times; concurrent calls share one attempt. */
  connect(): Promise<ImzoSnapshot> {
    this.#connecting ??= this.#connect().finally(() => {
      this.#connecting = undefined;
    });
    return this.#connecting;
  }

  async #connect(): Promise<ImzoSnapshot> {
    const { desktop, mobile } = this.#options;
    const mobileEnabled = mobile !== undefined && mobile !== false;
    this.#set({ status: 'connecting', error: undefined });

    if (
      desktop === false ||
      (mobileEnabled && (this.#options.mobileFirstOnPhones ?? true) && isMobileDevice())
    ) {
      this.#set({
        desktop: 'skipped',
        status: mobileEnabled ? 'ready' : 'unavailable',
        channel: mobileEnabled ? 'mobile' : undefined,
      });
      return this.#snapshot;
    }

    const state = await probeDesktop(desktop ?? {});
    if (state.status === 'ready') {
      this.#client = state.client;
      this.#set({
        status: 'ready',
        channel: 'desktop',
        desktop: 'ready',
        version: state.client.version.text,
      });
    } else {
      this.#set({
        status: mobileEnabled ? 'ready' : 'unavailable',
        channel: mobileEnabled ? 'mobile' : undefined,
        desktop: state.status,
        error: 'error' in state ? state.error : undefined,
      });
    }
    return this.#snapshot;
  }

  /** Reload the desktop key list. Returns [] when desktop is not connected. */
  async refreshKeys(options?: ListKeysOptions): Promise<readonly KeyRef[]> {
    if (!this.#client) return [];
    this.#set({ keysLoading: true });
    try {
      const keys = await this.#client.keys.all(options);
      this.#set({ keys, keysLoading: false });
      return keys;
    } catch (error) {
      this.#set({ keysLoading: false, error: ImzoError.from(error) });
      throw error;
    }
  }

  /** Sign with a desktop key. The key stays loaded (in memory) so E-IMZO's password memory works. */
  async sign(ref: KeyRef, data: BytesLike, options?: SignOptions): Promise<SignResult> {
    if (!this.#client) throw new ImzoError('NOT_RUNNING', 'Desktop E-IMZO is not connected');
    const key = await this.#client.ring.get(ref, options);
    return key.sign(data, options);
  }

  /** Run the ID-card flow with the configured endpoints. */
  mobileSign(
    intent: MobileIntent,
    onEvent?: (event: MobileEvent) => void,
    options: Omit<MobileSessionOptions, 'endpoints' | 'intent'> = {},
  ): Promise<MobileDone> {
    const endpoints = this.#options.mobile;
    if (endpoints === undefined || endpoints === false) {
      return Promise.reject(
        new ImzoError('PLUGIN_UNAVAILABLE', 'Mobile signing is not configured (options.mobile)'),
      );
    }
    return mobileSign({ ...options, endpoints, intent }, onEvent);
  }

  /** Unload keys and forget the connection (logout). */
  async dispose(): Promise<void> {
    await this.#client?.ring.clear();
    this.#client = undefined;
    this.#set({ ...INITIAL });
  }
}

/** Create the store. Call `connect()` once your UI mounts. */
export function createImzo(options: ImzoOptions = {}): ImzoStore {
  return new ImzoStore(options);
}
