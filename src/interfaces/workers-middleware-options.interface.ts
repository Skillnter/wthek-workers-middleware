/**
 * Configuration options for `KitWorkersErrorHandler` and
 * `KitWorkersMiddleware`.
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
   * Logs every error the handler receives: with `console.error` for `true`,
   * or with your function, which also gets the `Request` when there is one.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, request?: Request) => void);

  /**
   * Also answers `Error`s that aren't kit errors, in the kit format. An error
   * with a 4xx `status` or `statusCode` keeps it, and its message when it has
   * `expose: true`. Everything else becomes a 500 that never shows the error's
   * message.
   *
   * When `false`, those errors are rethrown. Thrown values that aren't
   * `Error`s are always answered with that 500.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}
