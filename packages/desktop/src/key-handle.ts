import { type BytesLike, toBase64, toBytes } from '@imzokit/gost';
import type { SignerId } from '@imzokit/protocol';
import type { Caller } from './caller.ts';
import type { KeyRef } from './key-ref.ts';

export interface SignOptions {
  /** Detached PKCS#7 (the data is not embedded). Default: attached. */
  detached?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface SignResult {
  /** Base64 PKCS#7 / CMS. Send it to your backend and verify it there with e-imzo-server. */
  pkcs7: string;
  detached: boolean;
  /** Hex serial number of the signer certificate, when E-IMZO reports it. */
  signerSerialNumber: string | undefined;
}

/**
 * A loaded key. Holds only E-IMZO's temporary key id, in memory.
 * E-IMZO keeps the password for this id (6 h if the user ticks "remember", else 1 min);
 * keep the handle to avoid asking again, dispose it on logout.
 */
export class KeyHandle implements AsyncDisposable {
  readonly #caller: Caller;
  #unloaded = false;

  constructor(
    caller: Caller,
    readonly ref: KeyRef,
    readonly signerId: SignerId,
  ) {
    this.#caller = caller;
  }

  /** Sign bytes, a UTF-8 string or a Blob. Base64 is handled for you. */
  async sign(data: BytesLike, options: SignOptions = {}): Promise<SignResult> {
    if (this.#unloaded) throw new Error('KeyHandle: sign() after unload()');
    const data64 = toBase64(await toBytes(data));
    const detached = options.detached ?? false;
    const reply = await this.#caller.call(
      'pkcs7',
      'create_pkcs7',
      [data64, this.signerId, detached ? 'yes' : 'no'],
      options,
    );
    return { pkcs7: reply.pkcs7_64, detached, signerSerialNumber: reply.signer_serial_number };
  }

  /** Release the key in E-IMZO. Hardware keys have nothing to release. Safe to call twice. */
  async unload(): Promise<void> {
    if (this.#unloaded) return;
    this.#unloaded = true;
    if (this.ref.kind === 'pfx' || this.ref.kind === 'ytks') {
      await this.#caller.call(this.ref.kind, 'unload_key', [this.signerId]).catch(() => undefined);
    }
  }

  async [Symbol.asyncDispose](): Promise<void> {
    await this.unload();
  }
}
