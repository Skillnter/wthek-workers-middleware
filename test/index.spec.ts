import { KitHttpError, KitGeneralError } from "http-error-kit";
import { KitWorkersErrorHandler, KitWorkersMiddleware } from "../src";

describe("@wthek/workers-middleware", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe("KitWorkersMiddleware", () => {
    it("returns handler Response when no error is thrown", async () => {
      const fetch = KitWorkersMiddleware(async () =>
        Response.json({ status: "ok" }, { status: 200 }),
      );
      const res = await fetch(new Request("https://worker.dev/health"), {}, {});

      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ status: "ok" });
    });

    it("formats KitHttpError into Web Standard Response", async () => {
      const fetch = KitWorkersMiddleware(async () => {
        throw new KitHttpError(404, "Worker route not found");
      });
      const res = await fetch(new Request("https://worker.dev/missing"), {}, {});

      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body.message).toBe("Worker route not found");
    });

    it("formats KitGeneralError into JSON Response and handles missing statusCode/toJSON", async () => {
      const fetch = KitWorkersMiddleware(async () => {
        throw new KitGeneralError(429, "Quota exceeded");
      });
      const res = await fetch(new Request("https://worker.dev/api"), {}, {});
      expect(res.status).toBe(429);
      expect((await res.json()).message).toBe("Quota exceeded");

      const fallbackErr = new KitGeneralError(500, "Fallback worker");
      (fallbackErr as any).getInputs = () => undefined;
      (fallbackErr as any).toJSON = undefined;
      const onError = KitWorkersErrorHandler();
      const fallbackRes = onError(fallbackErr);
      expect(fallbackRes.status).toBe(500);
      expect((await fallbackRes.json()).message).toBe("Fallback worker");
    });

    it("handles unknown errors as 500 with custom logger and boolean log: true", async () => {
      const logSpy = jest.fn();
      const fetch = KitWorkersMiddleware(
        async () => {
          throw new Error("KV timeout");
        },
        { log: logSpy, handleUnknownErrors: true },
      );
      const res = await fetch(new Request("https://worker.dev/api"), {}, {});
      expect(logSpy).toHaveBeenCalledTimes(1);
      expect(res.status).toBe(500);

      const onErrorBool = KitWorkersErrorHandler({ log: true });
      const nonErrRes = onErrorBool("string error");
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(nonErrRes.status).toBe(500);
    });

    it("rethrows unknown Error when handleUnknownErrors is false", async () => {
      const fetch = KitWorkersMiddleware(async () => {
        throw new Error("Unhandled worker error");
      });

      await expect(
        fetch(new Request("https://worker.dev/api"), {}, {}),
      ).rejects.toThrow("Unhandled worker error");
    });
  });

  describe("KitWorkersErrorHandler", () => {
    it("formats KitHttpError directly", async () => {
      const onError = KitWorkersErrorHandler();
      const res = onError(new KitHttpError(400, "Bad worker payload"));

      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.message).toBe("Bad worker payload");
    });
  });
});
