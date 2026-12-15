import type { IKitWorkersMiddlewareOptions } from "../interfaces";

/**
 * Logs an error as the `log` option asks: with `console.error` for `true`, with
 * the given function for a function, and not at all otherwise.
 *
 * @param {unknown} error - The error the handler received.
 * @param {Request | undefined} request - The request being answered, if known.
 * @param {IKitWorkersMiddlewareOptions["log"]} log - The `log` option.
 * @returns {void} Does not return a value.
 */
export const logError = (
  error: unknown,
  request: Request | undefined,
  log: IKitWorkersMiddlewareOptions["log"],
): void => {
  if (typeof log === "function") {
    log(error, request);
  } else if (log) {
    console.error(error);
  }
};
