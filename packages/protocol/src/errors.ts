/** Every failure in ImzoKit is an `ImzoError` with a stable `code` you can switch on. */
export type ImzoErrorCode =
  /** No answer on the local E-IMZO socket: the app is not installed or not running. */
  | 'NOT_RUNNING'
  /** The browser blocked the loopback connection (Chrome Local Network Access was denied). */
  | 'PERMISSION_DENIED'
  /** E-IMZO is running but older than the version this call needs. */
  | 'OUTDATED'
  /** E-IMZO refused the API-KEY for this domain. */
  | 'API_KEY_REJECTED'
  /** The plugin or method is not offered by this E-IMZO (checked against its apidoc). */
  | 'PLUGIN_UNAVAILABLE'
  /** E-IMZO answered `success: false`. The original text is in `reason`. */
  | 'EIMZO_FAILED'
  /** The call took longer than its timeout. */
  | 'TIMEOUT'
  /** The caller's AbortSignal fired. */
  | 'ABORTED'
  /** A reply did not have the expected shape. */
  | 'INVALID_RESPONSE'
  /** HTTP request to e-imzo-server or your proxy failed. */
  | 'NETWORK'
  /** e-imzo-server returned a status other than success. See `status` and `kind`. */
  | 'SERVER_STATUS'
  /** `@imzokit/server` was imported into browser code. */
  | 'BACKEND_IN_BROWSER'
  /** The mobile session expired before the phone uploaded a signature. */
  | 'MOBILE_EXPIRED'
  /** Signed documents that should be identical are not (multi-signature join). */
  | 'DOCUMENT_MISMATCH';

export interface ImzoErrorOptions {
  cause?: unknown;
  /** Raw `reason` text from E-IMZO or `message` from e-imzo-server. */
  reason?: string;
  /** e-imzo-server status code, when there is one. */
  status?: number;
}

export class ImzoError extends Error {
  override readonly name = 'ImzoError';
  readonly code: ImzoErrorCode;
  readonly reason: string | undefined;
  readonly status: number | undefined;

  constructor(code: ImzoErrorCode, message?: string, options: ImzoErrorOptions = {}) {
    super(
      message ?? options.reason ?? code,
      options.cause === undefined ? undefined : { cause: options.cause },
    );
    this.code = code;
    this.reason = options.reason;
    this.status = options.status;
  }

  /** Wrap anything thrown (AbortSignal reasons included) into an ImzoError. */
  static from(error: unknown): ImzoError {
    if (error instanceof ImzoError) return error;
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return new ImzoError('TIMEOUT', 'The E-IMZO call timed out', { cause: error });
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      return new ImzoError('ABORTED', 'The call was aborted', { cause: error });
    }
    return new ImzoError('NETWORK', error instanceof Error ? error.message : String(error), {
      cause: error,
    });
  }
}

/** Type guard that also narrows to one code: `if (isImzoError(e, 'NOT_RUNNING'))`. */
export function isImzoError(error: unknown, code?: ImzoErrorCode): error is ImzoError {
  return error instanceof ImzoError && (code === undefined || error.code === code);
}
