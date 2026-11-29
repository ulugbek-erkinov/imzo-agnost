import { fromBase64, toBase64, utf8 } from '@imzokit/gost';
import { type EimzoReply, ImzoError, MANIFEST, type PfxCertificateItem } from '@imzokit/protocol';
import type { Frame, SendOptions, Transport } from '@imzokit/transport';

type Handler = (args: readonly unknown[]) => EimzoReply | Promise<EimzoReply>;

export interface MockEimzoOptions {
  /** Reported version, default "6.3.7". */
  version?: string;
  edition?: string;
  /** Plugin -> methods offered by `apidoc`. Defaults to the generated v6.3.7 manifest. */
  manifest?: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
  pfx?: PfxCertificateItem[];
  ytks?: PfxCertificateItem[];
  readers?: unknown[];
  baikeyTokens?: unknown[];
  uzgrdTokens?: unknown[];
  ckcDevices?: unknown[];
  /** Reply `success: false` to `apikey`. */
  rejectApiKey?: boolean;
  /** Simulate E-IMZO not running: every call rejects like a refused socket. */
  offline?: boolean;
  /** Override or add any `plugin.method` (or `version`, `apidoc`, `apikey`). */
  handlers?: Readonly<Record<string, Handler>>;
}

export interface MockEimzo extends Transport {
  /** Every frame received, in order. */
  readonly calls: Frame[];
  /** Key ids currently loaded through `load_key`. */
  readonly loadedKeys: ReadonlySet<string>;
}

const ok = (fields: Record<string, unknown> = {}): EimzoReply => ({ success: true, ...fields });
const fail = (reason: string): EimzoReply => ({ success: false, reason });

/**
 * Deterministic fake PKCS#7 so tests can assert what was signed:
 * Base64 of `MOCK-PKCS7|<signer id>|<attached|detached>|<data Base64>`.
 */
export function mockPkcs7(signerId: string, data64: string, detached: boolean): string {
  return toBase64(utf8(`MOCK-PKCS7|${signerId}|${detached ? 'detached' : 'attached'}|${data64}`));
}

/** Decode a {@link mockPkcs7} value back into its parts. */
export function readMockPkcs7(pkcs7: string): {
  signerId: string;
  detached: boolean;
  data: Uint8Array;
} {
  const [tag, signerId, mode, data64] = new TextDecoder().decode(fromBase64(pkcs7)).split('|');
  if (tag !== 'MOCK-PKCS7' || signerId === undefined || data64 === undefined)
    throw new Error('Not a mock PKCS#7');
  return { signerId, detached: mode === 'detached', data: fromBase64(data64) };
}

/** An in-memory E-IMZO implementing every v6.3.7 plugin that matters for signing flows. */
export function mockEimzo(options: MockEimzoOptions = {}): MockEimzo {
  const [major = '6', minor = '3', patch = '7'] = (options.version ?? '6.3.7').split('.');
  const manifest = options.manifest ?? MANIFEST;
  const calls: Frame[] = [];
  const loadedKeys = new Set<string>();
  let nextKey = 1;

  const loadKey =
    (store: 'pfx' | 'ytks'): Handler =>
    (args) => {
      const [disk, path, name, alias] = args as string[];
      const found = (options[store] ?? []).some(
        (c) => c.disk === disk && c.path === path && c.name === name && c.alias === alias,
      );
      if (!found) return fail('Key not found');
      const keyId = `${store}-key-${nextKey++}`;
      loadedKeys.add(keyId);
      return ok({ keyId });
    };
  const unloadKey: Handler = ([id]) =>
    loadedKeys.delete(String(id)) ? ok() : fail('Key not loaded');

  const builtIn: Record<string, Handler> = {
    version: () => ok({ major, minor, patch, edition: options.edition ?? 'Standard' }),
    apidoc: () =>
      ok({
        plugins: Object.entries(manifest).map(([plugin, methods]) => ({
          name: plugin,
          functions: Object.entries(methods).map(([name, args]) => ({
            plugin,
            name,
            arguments: args.map((a) => ({ name: a, optional: false })),
          })),
        })),
      }),
    apikey: () => (options.rejectApiKey ? fail('API-KEY is invalid') : ok()),
    'pfx.list_all_certificates': () => ok({ certificates: options.pfx ?? [] }),
    'pfx.load_key': loadKey('pfx'),
    'pfx.unload_key': unloadKey,
    'pfx.verify_password': ([id]) => (loadedKeys.has(String(id)) ? ok() : fail('Key not loaded')),
    'ytks.list_all_certificates': () => ok({ certificates: options.ytks ?? [] }),
    'ytks.load_key': loadKey('ytks'),
    'ytks.unload_key': unloadKey,
    'idcard.list_readers': () => ok({ readers: options.readers ?? [] }),
    'baikey.list_tokens': () => ok({ tokens: options.baikeyTokens ?? [] }),
    'uzgrd.list_tokens': () => ok({ tokens: options.uzgrdTokens ?? [] }),
    'ckc.list_ckc': () => ok({ devices: options.ckcDevices ?? [] }),
    'pkcs7.create_pkcs7': ([data64, id, detached]) => {
      const signer = String(id);
      const hardware = signer === 'idcard' || signer === 'baikey' || signer === 'ckc';
      if (!hardware && !loadedKeys.has(signer)) return fail('Key not found by id');
      return ok({ pkcs7_64: mockPkcs7(signer, String(data64), detached === 'yes') });
    },
  };

  return {
    kind: 'mock',
    calls,
    loadedKeys,
    async send(frame: Frame, sendOptions?: SendOptions): Promise<EimzoReply> {
      calls.push(frame);
      if (sendOptions?.signal?.aborted) throw sendOptions.signal.reason;
      if (options.offline)
        throw new ImzoError('NOT_RUNNING', 'E-IMZO is not running on this computer (mock)');
      const key = frame.plugin ? `${frame.plugin}.${frame.name}` : frame.name;
      const handler = options.handlers?.[key] ?? builtIn[key];
      if (handler) return handler(frame.arguments ?? []);
      const offered =
        frame.plugin !== undefined && manifest[frame.plugin]?.[frame.name] !== undefined;
      return offered ? ok() : fail(`Unknown plugin function: ${key}`);
    },
  };
}
