import {
  type EimzoReply,
  type FtjcTokenItem,
  type HardwareSignerId,
  ImzoError,
  type KeyId,
  type PfxCertificateItem,
  parseAlias,
} from '@imzokit/protocol';
import type { SendOptions } from '@imzokit/transport';
import type { Caller } from './caller.ts';
import { KeyHandle } from './key-handle.ts';
import type { KeyKind, KeyRef } from './key-ref.ts';

interface Source {
  kind: KeyKind;
  plugin: string;
  method: string;
  args?: readonly unknown[];
  read(reply: EimzoReply): KeyRef[];
}

const list = (reply: EimzoReply, field: string): unknown[] =>
  Array.isArray(reply[field]) ? (reply[field] as unknown[]) : [];

const fileKeys =
  (kind: 'pfx' | 'ytks') =>
  (reply: EimzoReply): KeyRef[] =>
    (list(reply, 'certificates') as PfxCertificateItem[]).map((c) => ({
      kind,
      disk: c.disk,
      path: c.path,
      name: c.name,
      alias: c.alias,
      cert: parseAlias(c.alias),
    }));

/** One hardware entry per kind when at least one device is present. */
const hardware =
  <K extends 'idcard' | 'baikey' | 'uzgrd' | 'ckc'>(kind: K, field: string, as: string) =>
  (reply: EimzoReply): KeyRef[] => {
    const devices = list(reply, field);
    return devices.length > 0 ? [{ kind, [as]: devices } as unknown as KeyRef] : [];
  };

/** Every place E-IMZO can list keys from, in display order. */
const SOURCES: readonly Source[] = [
  { kind: 'pfx', plugin: 'pfx', method: 'list_all_certificates', read: fileKeys('pfx') },
  { kind: 'ytks', plugin: 'ytks', method: 'list_all_certificates', read: fileKeys('ytks') },
  {
    kind: 'idcard',
    plugin: 'idcard',
    method: 'list_readers',
    read: hardware('idcard', 'readers', 'readers'),
  },
  {
    kind: 'baikey',
    plugin: 'baikey',
    method: 'list_tokens',
    read: hardware('baikey', 'tokens', 'tokens'),
  },
  { kind: 'ckc', plugin: 'ckc', method: 'list_ckc', read: hardware('ckc', 'devices', 'devices') },
  {
    kind: 'uzgrd',
    plugin: 'uzgrd',
    method: 'list_tokens',
    read: hardware('uzgrd', 'tokens', 'tokens'),
  },
  {
    kind: 'ftjc',
    plugin: 'ftjc',
    method: 'list_all_keys',
    args: [''],
    read: (reply) =>
      (list(reply, 'tokens') as FtjcTokenItem[]).map((t) => ({
        kind: 'ftjc',
        cardUID: t.cardUID,
        cert: parseAlias(t.info),
      })),
  },
];

const HARDWARE_ID: Partial<Record<KeyKind, HardwareSignerId>> = {
  idcard: 'idcard',
  baikey: 'baikey',
  ckc: 'ckc',
};

export interface ListKeysOptions extends SendOptions {
  /** Which stores to read. Default: every store this E-IMZO offers. */
  kinds?: readonly KeyKind[];
  /** A store that fails is skipped; this callback receives its error. */
  onSourceError?: (kind: KeyKind, error: unknown) => void;
}

/** Lists keys from every store and loads them into {@link KeyHandle}s. */
export class KeyStore {
  constructor(private readonly caller: Caller) {}

  /** Stream keys as each store answers (stores are queried in parallel). */
  async *list(options: ListKeysOptions = {}): AsyncGenerator<KeyRef> {
    const kinds = new Set(options.kinds ?? SOURCES.map((s) => s.kind));
    const active = SOURCES.filter((s) => kinds.has(s.kind) && this.caller.has(s.plugin, s.method));
    const pending = new Map(
      active.map((source, i) => [
        i,
        this.caller
          .callAny(source.plugin, source.method, source.args ?? [], options)
          .then((reply) => source.read(reply))
          .catch((error: unknown) => {
            options.onSourceError?.(source.kind, error);
            return [] as KeyRef[];
          })
          .then((refs) => [i, refs] as const),
      ]),
    );
    while (pending.size > 0) {
      const [i, refs] = await Promise.race(pending.values());
      pending.delete(i);
      yield* refs;
    }
  }

  /** All keys, in store order. */
  async all(options: ListKeysOptions = {}): Promise<KeyRef[]> {
    const refs: KeyRef[] = [];
    for await (const ref of this.list(options)) refs.push(ref);
    const order = SOURCES.map((s) => s.kind);
    return refs.toSorted((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  }

  /** Load a key. File keys get a fresh E-IMZO key id; hardware keys use their literal signer id. */
  async load(ref: KeyRef, options?: SendOptions): Promise<KeyHandle> {
    switch (ref.kind) {
      case 'pfx': {
        const reply = await this.caller.call(
          'pfx',
          'load_key',
          [ref.disk, ref.path, ref.name, ref.alias],
          options,
        );
        return new KeyHandle(this.caller, ref, reply.keyId as KeyId);
      }
      case 'ytks': {
        const serial = ref.cert.serialNumber ?? '';
        const reply = await this.caller.call(
          'ytks',
          'load_key',
          [ref.disk, ref.path, ref.name, ref.alias, serial],
          options,
        );
        return new KeyHandle(this.caller, ref, reply.keyId as KeyId);
      }
      case 'ftjc': {
        const reply = await this.caller.callAny('ftjc', 'load_key', [ref.cardUID], options);
        return new KeyHandle(this.caller, ref, String(reply.keyId) as KeyId);
      }
      case 'uzgrd':
        throw new ImzoError(
          'PLUGIN_UNAVAILABLE',
          'E-IMZO documents no signer id for UZGUARD tokens. Sign with the "ckc" key instead.',
        );
      default:
        return new KeyHandle(this.caller, ref, HARDWARE_ID[ref.kind] as HardwareSignerId);
    }
  }
}
