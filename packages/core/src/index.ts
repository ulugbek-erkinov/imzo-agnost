// One import for apps: the pieces most UIs need, re-exported.

export {
  type KeyKind,
  type KeyRef,
  keyRefId,
  keyRefLabel,
  type SignOptions,
  type SignResult,
} from '@imzokit/desktop';
export type { BytesLike } from '@imzokit/gost';
export type {
  MobileDone,
  MobileEndpoints,
  MobileEvent,
  MobileIntent,
  MobileSessionOptions,
} from '@imzokit/mobile';
export {
  type CertSummary,
  ImzoError,
  type ImzoErrorCode,
  isExpired,
  isImzoError,
} from '@imzokit/protocol';
export { type Action, type ActionState, autoLoadKeys, createAction } from './action.ts';
export {
  createLogin,
  type Login,
  type LoginEndpoints,
  type LoginOptions,
  type LoginTarget,
} from './login.ts';
export {
  createMobileProgress,
  type MobileProgress,
  type MobileProgressState,
  type MobilePrompt,
  nextPrompt,
} from './prompt.ts';
export {
  type Channel,
  createImzo,
  type DesktopStatus,
  type ImzoOptions,
  type ImzoSnapshot,
  ImzoStore,
} from './store.ts';
