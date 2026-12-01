import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import type { IKitWorkersMiddlewareOptions } from "../interfaces";

/**
 * Creates a standalone Fetch API error handler `(error, request?) => Response`
 * for Cloudflare Workers, Cloudflare Pages Functions, and Web Standard routers.
 *
 * @param {IKitWorkersMiddlewareOptions} [options] Optional configuration.
 * @returns {Function} Error handler returning a Web Standard `Response`.
 *
 * @example
 * ```typescript
 * import { KitWorkersErrorHandler } from "@wthek/workers-middleware";
 *
 * const onError = KitWorkersErrorHandler({ log: true, handleUnknownErrors: true });
 * ```
 */
export function KitWorkersErrorHandler(
  options?: IKitWorkersMiddlewareOptions,
): (error: unknown, request?: Request) => Response {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return (error: unknown, request?: Request): Response => {
    if (log) {
      if (typeof log === "function") {
        log(error, request);
      } else {
        console.error(error);
      }
    }

    if (isKitHttpError(error)) {
      return error.toResponse();
    }

    if (isKitGeneralError(error)) {
      const statusCode =
        (error.getInputs()?.statusCode as number | undefined) ??
        INTERNAL_SERVER_ERROR;
      const payload =
        typeof error.toJSON === "function"
          ? error.toJSON()
          : { message: error.message, statusCode };
      return new Response(JSON.stringify(payload), {
        status: statusCode,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!handleUnknownErrors && error instanceof Error) {
      throw error;
    }

    return new Response(
      JSON.stringify({
        message: getStatusDescription(INTERNAL_SERVER_ERROR),
        statusCode: INTERNAL_SERVER_ERROR,
      }),
      {
        status: INTERNAL_SERVER_ERROR,
        headers: { "Content-Type": "application/json" },
      },
    );
  };
}

/**
 * Wraps a Cloudflare Worker `fetch(request, env, ctx)` handler with automatic
 * `http-error-kit` error catching and Web Standard `Response` serialization.
 *
 * @param {Function} handler The Worker fetch handler.
 * @param {IKitWorkersMiddlewareOptions} [options] Optional configuration.
 * @returns {Function} Wrapped Worker fetch handler.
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
 *     { log: true, handleUnknownErrors: true },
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

