/** Injection token for the framework-neutral handlers from @imzokit/server. */
export const IMZO = Symbol('IMZO');

export const IMZO_SERVER_URL = process.env.IMZO_SERVER_URL ?? 'http://127.0.0.1:8080';
/** Your site's domain, as registered for your E-IMZO API key. */
export const IMZO_HOST = process.env.IMZO_HOST ?? 'localhost';
