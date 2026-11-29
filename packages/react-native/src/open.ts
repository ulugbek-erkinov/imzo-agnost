import { EIMZO_APP_STORE_URL, EIMZO_PLAY_STORE_URL } from '@imzokit/mobile';

/** The part of React Native's `Linking` we use (injected, so the logic is testable without React Native). */
export interface LinkingLike {
  canOpenURL(url: string): Promise<boolean>;
  openURL(url: string): Promise<unknown>;
}

/**
 * Open the E-IMZO ID-CARD app with a deeplink. If it is not installed, open its store page and
 * return false. Android 11+ needs the `<queries>` entry that the Expo config plugin adds.
 */
export async function openEimzo(
  url: string,
  linking: LinkingLike,
  os: 'ios' | 'android' | string,
): Promise<boolean> {
  if (await linking.canOpenURL(url)) {
    await linking.openURL(url);
    return true;
  }
  await linking.openURL(os === 'ios' ? EIMZO_APP_STORE_URL : EIMZO_PLAY_STORE_URL);
  return false;
}
