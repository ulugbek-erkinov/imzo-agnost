/**
 * imzo-agnost 1.x API on top of ImzoKit, so existing apps keep working while they migrate.
 * Every entry point logs one deprecation notice. See https://ulugbek-erkinov.github.io/imzokit/migrate/
 */
import { connectDesktop, type DesktopClient, type KeyRef } from '@imzokit/desktop';
import { toBase64, utf8 } from '@imzokit/gost';
import { type EimzoReply, isExpired } from '@imzokit/protocol';
import { autoTransport, type Transport } from '@imzokit/transport';

type Callback = (event: unknown, data: EimzoReply) => void;
type ErrorCallback = (error?: unknown) => void;
type Fail = (error: unknown, reason: string | null) => void;

const warned = new Set<string>();
function deprecated(api: string, replacement: string): void {
  if (warned.has(api)) return;
  warned.add(api);
  console.warn(`[imzo-agnost] ${api} is deprecated. Use ${replacement} from ImzoKit.`);
}

let transport: Transport | undefined;
const getTransport = (): Transport => (transport ??= autoTransport());

/** Use a specific transport (tests, custom setups). */
export function setCompatTransport(t: Transport): void {
  transport = t;
  client = undefined;
}

const relay = (
  frame: { plugin?: string; name: string; arguments?: unknown[] },
  ok: Callback,
  fail?: ErrorCallback,
): void => {
  getTransport()
    .send(frame)
    .then((data) => ok(undefined, data))
    .catch((error: unknown) => fail?.(error));
};

/** The classic `CAPIWS` global. */
export const CAPIWS = {
  callFunction(
    frame: { plugin: string; name: string; arguments?: unknown[] },
    ok: Callback,
    fail?: ErrorCallback,
  ): void {
    deprecated('CAPIWS.callFunction', 'DesktopClient.call()');
    relay(frame, ok, fail);
  },
  version(ok: Callback, fail?: ErrorCallback): void {
    deprecated('CAPIWS.version', 'connectDesktop()');
    relay({ name: 'version' }, ok, fail);
  },
  apidoc(ok: Callback, fail?: ErrorCallback): void {
    relay({ name: 'apidoc' }, ok, fail);
  },
  apikey(domainAndKey: string[], ok: Callback, fail?: ErrorCallback): void {
    deprecated('CAPIWS.apikey', 'connectDesktop({ apiKeys })');
    relay({ name: 'apikey', arguments: domainAndKey }, ok, fail);
  },
};

let client: Promise<DesktopClient> | undefined;
const getClient = (): Promise<DesktopClient> =>
  (client ??= connectDesktop({ transport: getTransport() }));

/** The shape EIMZOClient.listAllUserKeys passed to itemIdGen / itemUiGen. */
export interface LegacyKeyItem {
  type: 'pfx' | 'ftjc' | 'ytks';
  disk?: string;
  path?: string;
  name?: string;
  alias?: string;
  cardUID?: string;
  serialNumber: string;
  validFrom: Date | undefined;
  validTo: Date | undefined;
  CN: string;
  TIN: string;
  UID: string;
  PINFL: string;
  O: string;
  T: string;
  expired: boolean;
  /** The ImzoKit key behind this item. */
  ref: KeyRef;
}

const toLegacy = (ref: KeyRef): LegacyKeyItem | undefined => {
  if (ref.kind !== 'pfx' && ref.kind !== 'ytks' && ref.kind !== 'ftjc') return undefined;
  const c = ref.cert;
  return {
    type: ref.kind,
    ...(ref.kind === 'ftjc'
      ? { cardUID: ref.cardUID }
      : { disk: ref.disk, path: ref.path, name: ref.name, alias: ref.alias }),
    serialNumber: c.serialNumber ?? '',
    validFrom: c.validFrom,
    validTo: c.validTo,
    CN: c.cn,
    TIN: c.tin ?? c.uid ?? '',
    UID: c.uid ?? '',
    PINFL: c.pinfl ?? '',
    O: c.organization ?? '',
    T: c.title ?? '',
    expired: isExpired(c),
    ref,
  };
};

/** Run `work` on the connected client and report through 1.x-style callbacks. */
function settle<T>(
  work: (c: DesktopClient) => Promise<T> | T,
  ok: (value: T) => void,
  fail: Fail,
): void {
  getClient()
    .then(work)
    .then(ok, (e: unknown) => fail(e, null));
}

/** The classic `EIMZOClient` object. */
export const EIMZOClient = {
  checkVersion(success: (major: string, minor: string) => void, fail: Fail): void {
    deprecated('EIMZOClient.checkVersion', 'connectDesktop()');
    settle(
      (c) => c.version,
      (v) => success(String(v.major), String(v.minor)),
      fail,
    );
  },
  installApiKeys(success: () => void, fail: Fail): void {
    deprecated('EIMZOClient.installApiKeys', 'connectDesktop({ apiKeys })');
    settle(() => undefined, success, fail);
  },
  listAllUserKeys(
    itemIdGen: (item: LegacyKeyItem, index: number) => string,
    itemUiGen: (id: string, item: LegacyKeyItem) => unknown,
    success: (items: unknown[], firstId: string | undefined) => void,
    fail: Fail,
  ): void {
    deprecated('EIMZOClient.listAllUserKeys', 'client.keys.all()');
    settle(
      async (c) =>
        (await c.keys.all({ kinds: ['pfx', 'ytks', 'ftjc'] }))
          .map(toLegacy)
          .filter((x) => x !== undefined),
      (legacy) => {
        const ids = legacy.map((item, i) => itemIdGen(item, i));
        success(
          legacy.map((item, i) => itemUiGen(ids[i] as string, item)),
          ids[0],
        );
      },
      fail,
    );
  },
  loadKey(item: LegacyKeyItem, success: (id: string) => void, fail: Fail): void {
    deprecated('EIMZOClient.loadKey', 'client.keys.load(ref)');
    settle(async (c) => (await c.ring.get(item.ref)).signerId, success, fail);
  },
  createPkcs7(
    id: string,
    data: string,
    _timestamper: unknown,
    success: (pkcs7: string) => void,
    fail: Fail,
    detached?: boolean,
    isDataBase64Encoded?: boolean,
  ): void {
    deprecated('EIMZOClient.createPkcs7', 'key.sign(data)');
    const data64 = isDataBase64Encoded ? data : toBase64(utf8(data));
    settle(
      async (c) =>
        (await c.call('pkcs7', 'create_pkcs7', [data64, id, detached ? 'yes' : 'no'])).pkcs7_64,
      success,
      fail,
    );
  },
  idCardIsPLuggedIn(success: (plugged: boolean) => void, fail: Fail): void {
    hardwarePresent('idcard', success, fail);
  },
  isBAIKTokenPLuggedIn(success: (plugged: boolean) => void, fail: Fail): void {
    hardwarePresent('baikey', success, fail);
  },
  isCKCPLuggedIn(success: (plugged: boolean) => void, fail: Fail): void {
    hardwarePresent('ckc', success, fail);
  },
};

function hardwarePresent(
  kind: 'idcard' | 'baikey' | 'ckc',
  success: (plugged: boolean) => void,
  fail: Fail,
): void {
  deprecated(`EIMZOClient (${kind})`, `client.keys.all({ kinds: ['${kind}'] })`);
  settle(async (c) => (await c.keys.all({ kinds: [kind] })).length > 0, success, fail);
}

const snake = (name: string): string =>
  name.replace(/Async$/, '').replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/**
 * A 1.x plugin object (`pfxPlugin`, `pkcs7Plugin`, ...): every `fooBarAsync(...args)` calls
 * `plugin.foo_bar(...args)` and resolves with the reply; `fooBar(...args, onSuccess, onError)` is
 * the callback form.
 */
export function legacyPlugin(plugin: string): Record<string, (...args: unknown[]) => unknown> {
  return new Proxy({} as Record<string, (...args: unknown[]) => unknown>, {
    get(_target, prop) {
      if (typeof prop !== 'string' || prop === 'then') return undefined;
      if (prop === 'name') return plugin;
      const method = snake(prop);
      if (prop.endsWith('Async')) {
        return async (...args: unknown[]) => {
          deprecated(`${plugin}Plugin.${prop}`, `client.call('${plugin}', '${method}', [...])`);
          return (await getClient()).callAny(plugin, method, args);
        };
      }
      return (...args: unknown[]) => {
        const fail = args.pop() as ErrorCallback;
        const ok = args.pop() as Callback;
        deprecated(`${plugin}Plugin.${prop}`, `client.call('${plugin}', '${method}', [...])`);
        relay({ plugin, name: method, arguments: args }, ok, fail);
      };
    },
  });
}

export const pfxPlugin: Record<string, (...args: unknown[]) => unknown> = legacyPlugin('pfx');
export const pkcs7Plugin: Record<string, (...args: unknown[]) => unknown> = legacyPlugin('pkcs7');
export const ftjcPlugin: Record<string, (...args: unknown[]) => unknown> = legacyPlugin('ftjc');

/** The 1.x `eimzoApi` aggregate. */
export const eimzoApi: Record<string, unknown> = new Proxy(
  { capiws: CAPIWS, client: EIMZOClient } as Record<string, unknown>,
  {
    get: (target, prop) =>
      typeof prop === 'string' ? (target[prop] ?? legacyPlugin(prop)) : undefined,
  },
);
export default eimzoApi;
