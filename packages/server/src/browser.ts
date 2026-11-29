/**
 * Resolved instead of the real entry when a bundler targets the browser (the "browser" export
 * condition). It exports nothing, so `import { createImzoServer } from '@imzokit/server'` fails the
 * front-end build, and it throws if loaded anyway: /backend/* endpoints must stay on your server.
 */
throw new Error(
  '[@imzokit/server] This package must not run in the browser: it calls e-imzo-server /backend/* routes. ' +
    'Use it in your backend and call your own API from the page.',
);
