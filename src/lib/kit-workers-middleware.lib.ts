import type { IKitWorkersMiddlewareOptions } from "../interfaces";
import { KitWorkersErrorHandler } from "./kit-workers-error-handler.lib";

/**
 * Wraps a Worker `fetch(request, env, ctx)` handler, so errors it throws are
 * answered by `KitWorkersErrorHandler`.
 *
 * @param {Function} handler - The Worker fetch handler.
 * @param {IKitWorkersMiddlewareOptions} [options] - Optional configuration.
 * @returns {Function} The wrapped fetch handler.
 *
 * @example
 * ```typescript
 * import { NotFoundError } from "http-error-kit";
 * import { KitWorkersMiddleware } from "@wthek/workers-middleware";
 *
 * export default {
 *   fetch: KitWorkersMiddleware(
 *     async () => {
 *       throw new NotFoundError("Route not found");
 *     },
 *     { handleUnknownErrors: true },
 *   ),
 * };
 * ```
 */
export function KitWorkersMiddleware<TEnv = unknown, TContext = unknown>(
  // eslint-disable-next-line no-unused-vars
  handler: (
    request: Request,
    env: TEnv,
    ctx: TContext,
  ) => Response | Promise<Response>,
  options?: IKitWorkersMiddlewareOptions,
): (request: Request, env: TEnv, ctx: TContext) => Promise<Response> {
  const onError = KitWorkersErrorHandler(options);

  return async (
    request: Request,
    env: TEnv,
    ctx: TContext,
  ): Promise<Response> => {
    try {
      return await handler(request, env, ctx);
    } catch (error) {
      return onError(error, request);
    }
  };
}
