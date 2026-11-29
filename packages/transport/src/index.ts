import { extensionTransport, findExtension } from './extension.ts';
import type { Transport } from './types.ts';
import { type WebSocketTransportOptions, webSocketTransport } from './websocket.ts';

export { type EimzoExtension, extensionTransport, findExtension } from './extension.ts';
export { type LoopbackPermission, loopbackPermission } from './permission.ts';
export { deadline, timeoutFor } from './timeout.ts';
export { type Frame, type SendOptions, TIMEOUTS, type Transport } from './types.ts';
export {
  defaultUrl,
  EIMZO_PORTS,
  type WebSocketTransportOptions,
  webSocketTransport,
} from './websocket.ts';

/** The E-IMZO browser extension when it is injected, otherwise the local WebSocket. */
export function autoTransport(options: WebSocketTransportOptions = {}): Transport {
  const ext = findExtension();
  return ext ? extensionTransport(ext) : webSocketTransport(options);
}
