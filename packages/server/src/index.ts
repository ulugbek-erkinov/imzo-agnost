export { ImzoError, type ImzoErrorCode, isImzoError } from '@imzokit/protocol';
export {
  createImzoServer,
  type Health,
  ImzoServer,
  type ImzoServerOptions,
  type Outcome,
  type RequestContext,
} from './client.ts';
export {
  type ApiError,
  type ApiResult,
  createImzoHandlers,
  type ImzoHandlers,
  type Signer,
} from './handlers.ts';
export { defaultHttpClient, type HttpClient, type HttpRequest, type HttpResponse } from './http.ts';
export { type Person, personOf } from './person.ts';
export { createFrontendProxy, DEFAULT_FRONTEND_ROUTES, type ProxyOptions } from './proxy.ts';
