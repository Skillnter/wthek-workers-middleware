import { NotFoundError, serializeKitError } from "http-error-kit";
import { toResponse } from "../utils";

/**
 * Creates a handler `(request) => Response` that answers a request no route
 * matched with a kit `NotFoundError`, in the same format as every other error
 * (Problem Details when it's on, with the path as `instance`).
 *
 * Use it as the catch-all route of your router, or return it from your fetch
 * handler when nothing matched.
 *
 * @returns {Function} The not-found handler.
 *
 * @example
 * ```typescript
 * const notFound = KitWorkersNotFoundHandler();
 *
 * export default {
 *   fetch: KitWorkersMiddleware(async (request) => {
 *     if (new URL(request.url).pathname === "/") return new Response("ok");
 *     return notFound(request);
 *   }),
 * };
 * ```
 */
export function KitWorkersNotFoundHandler(): (request: Request) => Response {
  return (request: Request): Response => {
    const { pathname } = new URL(request.url);
    return toResponse(
      serializeKitError(new NotFoundError(undefined, undefined, pathname), {
        handleUnknownErrors: true,
      }),
    );
  };
}
