import {
  BadRequestError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
} from "http-error-kit";
import { KitGeneralError } from "http-error-kit/generic";
import {
  KitWorkersErrorHandler,
  KitWorkersMiddleware,
  KitWorkersNotFoundHandler,
  type IKitWorkersMiddlewareOptions,
} from "../src";

const req = (path = "/r"): Request => new Request(`https://worker.dev${path}`);

const run = (
  thrown: () => unknown,
  options?: IKitWorkersMiddlewareOptions,
): Promise<Response> =>
  KitWorkersMiddleware(async () => {
    await Promise.resolve();
    throw thrown();
  }, options)(req(), {}, {});

const statusError = (status: number, message: string, expose?: boolean) =>
  Object.assign(new Error(message), { status, expose });

afterEach(() => {
  KitHttpErrorConfig.resetFormatter();
  jest.restoreAllMocks();
});

describe("KitWorkersMiddleware", () => {
  describe("handled requests", () => {
    it("returns the handler's response", async () => {
      const fetch = KitWorkersMiddleware(() => Response.json({ ok: true }));
      const res = await fetch(req(), {}, {});
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    });

    it("passes the request, env and ctx to the handler", async () => {
      const handler = jest.fn(() => new Response("ok"));
      const request = req();
      const env = { KEY: "v" };
      const ctx = { waitUntil: jest.fn() };
      await KitWorkersMiddleware(handler)(request, env, ctx);
      expect(handler).toHaveBeenCalledWith(request, env, ctx);
    });
  });

  describe("kit errors", () => {
    it("answer a KitGeneralError with its status and JSON body", async () => {
      const res = await run(
        () => new BadRequestError("Invalid email", { field: "email" }),
      );
      expect(res.status).toBe(400);
      expect(res.headers.get("content-type")).toBe("application/json");
      expect(await res.json()).toEqual({
        statusCode: 400,
        message: "Invalid email",
        details: { field: "email" },
      });
    });

    it("answer a KitHttpError with its formatter output", async () => {
      const res = await run(() =>
        new KitHttpError(409, "Taken").setFormatter((s, m) => ({
          code: s,
          error: m,
        })),
      );
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ code: 409, error: "Taken" });
    });

    it("keep a KitGeneralError created directly", async () => {
      const res = await run(() => new KitGeneralError(422, "Unprocessable"));
      expect(res.status).toBe(422);
      expect(await res.json()).toMatchObject({ message: "Unprocessable" });
    });

    it.each([
      [
        "KitGeneralError",
        () =>
          new UnauthorizedError("Token expired").setHeader(
            "WWW-Authenticate",
            'Bearer realm="api"',
          ),
      ],
      [
        "KitHttpError",
        () =>
          new KitHttpError(401, "Token expired").setHeader(
            "WWW-Authenticate",
            'Bearer realm="api"',
          ),
      ],
    ])("send the headers of a %s", async (_name, thrown) => {
      const res = await run(thrown);
      expect(res.status).toBe(401);
      expect(res.headers.get("www-authenticate")).toBe('Bearer realm="api"');
    });

    it("are Problem Details as application/problem+json when that is on", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await run(
        () => new NotFoundError("User 42 not found", { userId: "42" }),
      );
      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toBe("application/problem+json");
      expect(await res.json()).toMatchObject({
        title: "Not Found",
        status: 404,
        detail: "User 42 not found",
        userId: "42",
      });
    });

    it("answer errors thrown synchronously", async () => {
      const fetch = KitWorkersMiddleware(() => {
        throw new BadRequestError("Nope");
      });
      const res = await fetch(req(), {}, {});
      expect(res.status).toBe(400);
    });
  });

  describe("unknown errors without handleUnknownErrors", () => {
    it("rethrow an Error", async () => {
      const error = new Error("SECRET");
      await expect(run(() => error)).rejects.toBe(error);
    });

    it("rethrow an Error with a 4xx status", async () => {
      const error = statusError(400, "Bad", true);
      await expect(run(() => error)).rejects.toBe(error);
    });

    it.each([null, undefined, "SECRET", 42, { message: "SECRET" }])(
      "mask a thrown %p as a 500",
      async (value) => {
        const res = await run(() => value);
        expect(res.status).toBe(500);
        expect(await res.json()).toEqual({
          statusCode: 500,
          message: "Internal Server Error",
        });
      },
    );
  });

  describe("unknown errors with handleUnknownErrors", () => {
    const on = { handleUnknownErrors: true };

    it("mask an Error as a 500 JSON body", async () => {
      const res = await run(() => new Error("SECRET"), on);
      expect(res.status).toBe(500);
      expect(res.headers.get("content-type")).toBe("application/json");
      const text = await res.text();
      expect(text).not.toContain("SECRET");
      expect(JSON.parse(text)).toEqual({
        statusCode: 500,
        message: "Internal Server Error",
      });
    });

    it("mask as Problem Details when that is on", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await run(() => new Error("SECRET"), on);
      expect(res.status).toBe(500);
      expect(res.headers.get("content-type")).toBe("application/problem+json");
      expect(await res.text()).not.toContain("SECRET");
    });

    it("keep a 4xx status, and the message when exposed", async () => {
      const res = await run(() => statusError(403, "No access", true), on);
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({
        statusCode: 403,
        message: "No access",
      });
    });

    it("keep a 4xx status, with the status phrase when not exposed", async () => {
      const res = await run(() => statusError(400, "SECRET"), on);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({
        statusCode: 400,
        message: "Bad Request",
      });
    });

    it("mask a 5xx status", async () => {
      const res = await run(() => statusError(503, "SECRET", true), on);
      expect(res.status).toBe(500);
      expect(await res.text()).not.toContain("SECRET");
    });
  });
});

describe("KitWorkersErrorHandler", () => {
  it("logs with console.error when log is true", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const error = new BadRequestError("Nope");
    KitWorkersErrorHandler({ log: true })(error, req());
    expect(spy).toHaveBeenCalledWith(error);
  });

  it("calls a custom logger with the error and the request", () => {
    const log = jest.fn();
    const error = new Error("boom");
    const request = req();
    KitWorkersErrorHandler({ log, handleUnknownErrors: true })(error, request);
    expect(log).toHaveBeenCalledWith(error, request);
  });

  it("logs before rethrowing", () => {
    const log = jest.fn();
    const error = new Error("boom");
    expect(() => KitWorkersErrorHandler({ log })(error)).toThrow(error);
    expect(log).toHaveBeenCalledWith(error, undefined);
  });

  it("does not log by default", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    KitWorkersErrorHandler()(new BadRequestError("Nope"));
    expect(spy).not.toHaveBeenCalled();
  });

  it("answers without a request", async () => {
    const res = KitWorkersErrorHandler()(new BadRequestError("Nope"));
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ message: "Nope" });
  });
});

describe("KitWorkersNotFoundHandler", () => {
  it("answers 404 in the kit's format", async () => {
    const res = KitWorkersNotFoundHandler()(req("/missing?q=1"));
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("application/json");
    expect(await res.json()).toEqual({ statusCode: 404, message: "Not Found" });
  });

  it("carries the path, without the query, as the Problem Details instance", async () => {
    KitHttpErrorConfig.useProblemDetails();
    const res = KitWorkersNotFoundHandler()(req("/missing?q=1"));
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("application/problem+json");
    expect(await res.json()).toMatchObject({
      title: "Not Found",
      status: 404,
      instance: "/missing",
    });
  });

  it("works as the fallback of a wrapped fetch handler", async () => {
    const notFound = KitWorkersNotFoundHandler();
    const fetch = KitWorkersMiddleware(async (request) =>
      new URL(request.url).pathname === "/"
        ? new Response("home")
        : notFound(request),
    );
    expect((await fetch(req("/"), {}, {})).status).toBe(200);
    expect((await fetch(req("/nope"), {}, {})).status).toBe(404);
  });
});
