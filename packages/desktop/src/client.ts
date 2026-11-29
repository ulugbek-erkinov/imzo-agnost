import {
  type EimzoReply,
  ImzoError,
  isImzoError,
  MANIFEST,
  type MethodArgs,
  type MethodName,
  type MethodReply,
  type PluginName,
  type VersionReply,
} from '@imzokit/protocol';
import { autoTransport, type SendOptions, type Transport } from '@imzokit/transport';
import { Caller } from './caller.ts';
import { KeyRing } from './key-ring.ts';
import { KeyStore } from './key-store.ts';
import { type EimzoVersion, parseVersion, versionAtLeast } from './version.ts';

/**
 * Public development keys from the official E-IMZO docs. They only work on pages served from
 * localhost / 127.0.0.1. Production domains need their own key, or E-IMZO v6 loads it itself.
 */
export const DEV_API_KEYS: Readonly<Record<string, string>> = {
  localhost:
    '96D0C1491615C82B9A54D9989779DF825B690748224C2B04F500F370D51827CE2644D8D4A82C18184D73AB8530BB8ED537269603F61DB0D03D2104ABF789970B',
  '127.0.0.1':
    'A7BCFA5D490B351BE0754130DF03A068F855DB4333D43921125B9CF2670EF6A40370C646B90401955E1F7BC9CDBF59CE0B2C5467D820BE189C845D0B79CFC96F',
};

export interface DesktopOptions extends SendOptions {
  /** Defaults to the E-IMZO browser extension when present, else the local WebSocket. */
  transport?: Transport;
  /** Domain -> API-KEY. Sent only to E-IMZO older than v6, which cannot load keys by itself. */
  apiKeys?: Readonly<Record<string, string>>;
  /** Refuse older E-IMZO versions, e.g. "4.86". */
  minVersion?: string;
}

/** Connected E-IMZO desktop app. */
export class DesktopClient {
  readonly keys: KeyStore;
  /** In-memory cache of loaded keys for this page. */
  readonly ring: KeyRing;

  constructor(
    readonly version: EimzoVersion,
    readonly caller: Caller,
  ) {
    this.keys = new KeyStore(caller);
    this.ring = new KeyRing(this.keys);
  }

  /** Does this E-IMZO offer a plugin or method? Based on its live `apidoc`. */
  has(plugin: string, method?: string): boolean {
    return this.caller.has(plugin, method);
  }

  /** Typed call to any documented plugin method. */
  call<P extends PluginName, M extends MethodName<P>>(
    plugin: P,
    method: M,
    args: MethodArgs<P, M>,
    options?: SendOptions,
  ): Promise<MethodReply<P, M>> {
    return this.caller.call(plugin, method, args, options);
  }

  /** Untyped call, for plugins of other editions (for example `ftjc`, `tunnel`). */
  callAny(
    plugin: string,
    method: string,
    args?: readonly unknown[],
    options?: SendOptions,
  ): Promise<EimzoReply> {
    return this.caller.callAny(plugin, method, args, options);
  }
}

interface ApidocReply {
  plugins?: { name: string; functions?: { name: string }[] }[];
}

/**
 * `plugin.method` set from a live apidoc reply (E-IMZO 6 sends a bare array of plugins; the
 * extension may wrap it in `{ plugins }`). Falls back to the generated manifest.
 */
function methodsFrom(reply: unknown): Set<string> {
  const plugins = Array.isArray(reply) ? reply : (reply as ApidocReply | undefined)?.plugins;
  const out = new Set<string>();
  if (Array.isArray(plugins)) {
    for (const p of plugins as NonNullable<ApidocReply['plugins']>) {
      for (const f of p.functions ?? []) out.add(`${p.name}.${f.name}`);
    }
  }
  if (out.size === 0) {
    for (const [plugin, methods] of Object.entries(MANIFEST))
      for (const m of Object.keys(methods)) out.add(`${plugin}.${m}`);
  }
  return out;
}

/**
 * Connect to the local E-IMZO: version check, capability discovery, API-KEY (pre-v6 only).
 * Throws an {@link ImzoError}: NOT_RUNNING, PERMISSION_DENIED, OUTDATED or API_KEY_REJECTED.
 */
export async function connectDesktop(options: DesktopOptions = {}): Promise<DesktopClient> {
  const transport = options.transport ?? autoTransport();
  const version = parseVersion(
    (await transport.send({ name: 'version' }, options)) as VersionReply,
  );

  if (options.minVersion && !versionAtLeast(version, options.minVersion)) {
    throw new ImzoError(
      'OUTDATED',
      `E-IMZO ${version.text} is older than the required ${options.minVersion}`,
    );
  }

  if (version.major < 6) {
    const pairs = Object.entries({ ...DEV_API_KEYS, ...options.apiKeys }).flat();
    const reply = await transport.send({ name: 'apikey', arguments: pairs }, options);
    if (reply.success !== true) {
      throw new ImzoError('API_KEY_REJECTED', reply.reason ?? 'E-IMZO rejected the API-KEY', {
        reason: reply.reason ?? '',
      });
    }
  }

  // apidoc can be large and is not critical: on failure, assume the generated manifest.
  const apidoc = await transport.send({ name: 'apidoc' }, options).catch(() => undefined);
  return new DesktopClient(version, new Caller(transport, methodsFrom(apidoc)));
}

/** What a UI should show before the user can sign. */
export type DesktopState =
  | { status: 'ready'; client: DesktopClient }
  | { status: 'not-installed' }
  | { status: 'permission-denied' }
  | { status: 'outdated'; error: ImzoError }
  | { status: 'api-key-rejected'; error: ImzoError }
  | { status: 'error'; error: ImzoError };

/** Like {@link connectDesktop} but never throws: returns a state for the UI. */
export async function probeDesktop(options: DesktopOptions = {}): Promise<DesktopState> {
  try {
    return { status: 'ready', client: await connectDesktop(options) };
  } catch (cause) {
    const error = ImzoError.from(cause);
    if (isImzoError(error, 'NOT_RUNNING')) return { status: 'not-installed' };
    if (isImzoError(error, 'PERMISSION_DENIED')) return { status: 'permission-denied' };
    if (isImzoError(error, 'OUTDATED')) return { status: 'outdated', error };
    if (isImzoError(error, 'API_KEY_REJECTED')) return { status: 'api-key-rejected', error };
    return { status: 'error', error };
  }
}
