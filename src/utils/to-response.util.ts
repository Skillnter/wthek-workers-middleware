import type { ISerializedKitError } from "http-error-kit";

/**
 * Builds the `Response` for what `serializeKitError` returned: its status,
 * headers, content type (`application/problem+json` under Problem Details) and
 * JSON body.
 *
 * @param {ISerializedKitError} out - The serialized error.
 * @returns {Response} The Web Standard response.
 */
export const toResponse = (out: ISerializedKitError): Response =>
  new Response(JSON.stringify(out.body), {
    status: out.status,
    headers: { ...out.headers, "Content-Type": out.contentType },
  });
