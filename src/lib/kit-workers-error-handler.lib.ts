import { serializeKitError } from "http-error-kit";
import type { IKitWorkersMiddlewareOptions } from "../interfaces";
import { logError, toResponse } from "../utils";

/**
 * Creates an error handler `(error, request?) => Response` for Cloudflare
 * Workers, Pages Functions and routers built on the Fetch API.
 *
 * Kit errors get their status, headers and body (Problem Details when it's
 * on). Other `Error`s are rethrown unless `handleUnknownErrors` is on; thrown
 * values that aren't `Error`s always get a 500 that reveals nothing.
 *
 * @param {IKitWorkersMiddlewareOptions} [options] - Optional configuration.
 * @returns {Function} The error handler.
 *
 * @example
 * ```typescript
 * import { KitWorkersErrorHandler } from "@wthek/workers-middleware";
 *
 * const onError = KitWorkersErrorHandler({ handleUnknownErrors: true });
 * router.fetch(request).catch((error) => onError(error, request));
 * ```
 */
export function KitWorkersErrorHandler(
  options?: IKitWorkersMiddlewareOptions,
): (error: unknown, request?: Request) => Response {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return (error: unknown, request?: Request): Response => {
    logError(error, request, log);
    const out = serializeKitError(error, {
      handleUnknownErrors: handleUnknownErrors || !(error instanceof Error),
    });
    if (!out) throw error;
    return toResponse(out);
  };
}
