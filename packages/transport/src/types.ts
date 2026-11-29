import type { EimzoReply } from '@imzokit/protocol';

/** One JSON frame sent to E-IMZO. Plugin calls have `plugin`; `version`, `apidoc`, `apikey` do not. */
export interface Frame {
  plugin?: string;
  name: string;
  arguments?: readonly unknown[];
}

export interface SendOptions {
  /** Cancel the call. The socket is closed and the promise rejects with `ABORTED`. */
  signal?: AbortSignal;
  /** Override the timeout for this call, in milliseconds. */
  timeoutMs?: number;
}

/** Anything that can deliver a frame to E-IMZO and return its reply. */
export interface Transport {
  /** Short name for diagnostics: `websocket`, `extension`, `mock`. */
  readonly kind: string;
  send(frame: Frame, options?: SendOptions): Promise<EimzoReply>;
}

/** Default timeouts. Interactive calls wait for the user to type a password or PIN. */
export const TIMEOUTS = {
  quick: 10_000,
  interactive: 300_000,
} as const;
