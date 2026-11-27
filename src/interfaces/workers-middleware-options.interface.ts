/**
 * Configuration options for Cloudflare Workers / Web Fetch API error handling.
 *
 * @example
 * ```typescript
 * import type { IKitWorkersMiddlewareOptions } from "@wthek/workers-middleware";
 *
 * const options: IKitWorkersMiddlewareOptions = {
 *   log: true,
 *   handleUnknownErrors: true,
 * };
 * ```
 */
export interface IKitWorkersMiddlewareOptions {
  /**
   * Optional logger callback or boolean flag.
   * When `true`, logs via `console.error`.
   * When a function, receives the error and optional `Request`.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, request?: Request) => void);

  /**
   * If `true`, catches non-Kit errors and returns a structured 500 JSON `Response`
   * instead of rethrowing or leaking raw error messages.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}

