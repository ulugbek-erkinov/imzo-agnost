import { INTERACTIVE_METHODS } from '@imzokit/protocol';
import { type Frame, type SendOptions, TIMEOUTS } from './types.ts';

/** Timeout for a frame: the caller's value, else long for password/PIN dialogs, else short. */
export function timeoutFor(frame: Frame, options: SendOptions = {}): number {
  if (options.timeoutMs !== undefined) return options.timeoutMs;
  return frame.plugin && INTERACTIVE_METHODS.has(`${frame.plugin}.${frame.name}`)
    ? TIMEOUTS.interactive
    : TIMEOUTS.quick;
}

/** The caller's signal combined with the timeout. */
export function deadline(frame: Frame, options: SendOptions = {}): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutFor(frame, options));
  return options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
}
