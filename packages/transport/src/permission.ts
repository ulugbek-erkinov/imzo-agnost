/**
 * Chrome Local Network Access (Chrome 142+ for HTTP, 147+ for WebSockets) asks the user before a
 * public site may connect to 127.0.0.1. E-IMZO lives there, so a denied prompt breaks signing.
 */
export type LoopbackPermission = 'granted' | 'prompt' | 'denied' | 'unsupported';

/** Query the `loopback-network` permission. Returns `unsupported` where the browser has no such permission. */
export async function loopbackPermission(): Promise<LoopbackPermission> {
  const permissions = (globalThis.navigator as Navigator | undefined)?.permissions;
  if (!permissions?.query) return 'unsupported';
  try {
    const status = await permissions.query({ name: 'loopback-network' as PermissionName });
    return status.state;
  } catch {
    return 'unsupported';
  }
}
