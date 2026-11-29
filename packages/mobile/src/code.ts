import { type BytesLike, crc32Hex, ozdst1106Hex, toBytes } from '@imzokit/gost';

/** Android package of the official E-IMZO ID-CARD app. */
export const EIMZO_ANDROID_PACKAGE = 'uz.yt.idcard.eimzo' as const;
export const EIMZO_PLAY_STORE_URL: string = `https://play.google.com/store/apps/details?id=${EIMZO_ANDROID_PACKAGE}`;
/** Official iOS app "E-IMZO (ID Карта)" by the Scientific Information Center of New Technologies. */
export const EIMZO_APP_STORE_URL = 'https://apps.apple.com/app/id1563416406' as const;

/**
 * The code the E-IMZO ID-CARD app reads from a QR or deeplink:
 * `siteId + documentId + OzDSt1106(hash) + CRC32`. Identical to the official
 * e-imzo-mobile.js, Flutter and Android samples.
 */
export function buildMobileCode(siteId: string, documentId: string, hashHex: string): string {
  const body = `${siteId}${documentId}${hashHex}`;
  return body + crc32Hex(body);
}

/** Hash of what the phone will sign: the challenge text for login, the document bytes for signing. */
export async function hashForMobile(data: BytesLike): Promise<string> {
  return ozdst1106Hex(await toBytes(data));
}

/** `eimzo://sign?qc=<code>`, which opens the E-IMZO ID-CARD app. */
export function deeplinkUrl(code: string): string {
  return `eimzo://sign?qc=${code}`;
}

/** Phones and tablets get the deeplink; desktops get a QR code to scan. */
export function isMobileDevice(
  userAgent: string | undefined = globalThis.navigator?.userAgent,
): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent ?? '');
}
