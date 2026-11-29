export { Caller } from './caller.ts';
export {
  connectDesktop,
  DEV_API_KEYS,
  DesktopClient,
  type DesktopOptions,
  type DesktopState,
  probeDesktop,
} from './client.ts';
export { KeyHandle, type SignOptions, type SignResult } from './key-handle.ts';
export { type KeyKind, type KeyRef, keyRefId, keyRefLabel } from './key-ref.ts';
export { KeyRing } from './key-ring.ts';
export { KeyStore, type ListKeysOptions } from './key-store.ts';
export { type EimzoVersion, parseVersion, versionAtLeast } from './version.ts';
