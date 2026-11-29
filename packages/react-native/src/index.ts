import { ImzoError, type MobileDone, type MobileEvent, type MobileIntent } from '@imzokit/core';
import { type MobileEndpoints, type MobileSessionOptions, mobileSign } from '@imzokit/mobile';
import { useCallback, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { openEimzo } from './open.ts';

export * from '@imzokit/core';
export { type LinkingLike, openEimzo } from './open.ts';

export interface UseMobileSignOptions
  extends Omit<MobileSessionOptions, 'endpoints' | 'intent' | 'presentation'> {
  /** Absolute URL of your proxy to e-imzo-server `/frontend/mobile`. */
  endpoints: MobileEndpoints | string;
}

/**
 * Sign or log in with the E-IMZO ID-CARD app from a React Native / Expo app.
 * Opens the app by deeplink, polls until the signature arrives, returns the documentId for your backend.
 */
export function useMobileSign(options: UseMobileSignOptions): {
  run: (intent: MobileIntent) => Promise<MobileDone>;
  event: MobileEvent | undefined;
  pending: boolean;
  error: ImzoError | undefined;
  result: MobileDone | undefined;
} {
  const [event, setEvent] = useState<MobileEvent>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ImzoError>();
  const [result, setResult] = useState<MobileDone>();

  const run = useCallback(
    async (intent: MobileIntent): Promise<MobileDone> => {
      setPending(true);
      setError(undefined);
      setResult(undefined);
      const controller = new AbortController();
      try {
        const done = await mobileSign(
          { ...options, signal: controller.signal, intent, presentation: 'deeplink' },
          (e) => {
            setEvent(e);
            if (e.type === 'deeplink') {
              void openEimzo(e.url, Linking, Platform.OS).then((opened) => {
                if (!opened)
                  controller.abort(
                    new ImzoError('NOT_RUNNING', 'The E-IMZO ID-CARD app is not installed'),
                  );
                return opened;
              });
            }
          },
        );
        setResult(done);
        return done;
      } catch (cause) {
        const failure = ImzoError.from(
          controller.signal.aborted ? controller.signal.reason : cause,
        );
        setError(failure);
        throw failure;
      } finally {
        setPending(false);
      }
    },
    [options],
  );
  return { run, event, pending, error, result };
}
