# Official @wthek Extension – Cloudflare Workers Middleware for `http-error-kit`

**Seamless Cloudflare Workers & Web Fetch API Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware answers `http-error-kit` errors with a Web Standard `Response` carrying their status code, headers and JSON body, as Problem Details when that is on._

> 💡 What the HEK?! Need a zero-Node-dependency way to manage `http-error-kit` error responses in Cloudflare Workers & Pages Functions? `@wthek/workers-middleware` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Fworkers-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/workers-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fworkers-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/workers-middleware)](https://bundlejs.com/?q=@wthek/workers-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](https://www.npmjs.com/package/@wthek/workers-middleware)
[![GitHub license](https://img.shields.io/github/license/Skillnter/wthek-workers-middleware?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/Skillnter/wthek-workers-middleware/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/5e38979a29934273810b39798c71b44a)](https://app.codacy.com/gh/Skillnter/wthek-workers-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/5e38979a29934273810b39798c71b44a)](https://app.codacy.com/gh/Skillnter/wthek-workers-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/workers-middleware/)](https://socket.dev/npm/package/@wthek/workers-middleware/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/workers-middleware/badge.svg)](https://snyk.io/test/npm/@wthek/workers-middleware)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-workers-middleware)](https://github.com/Skillnter/wthek-workers-middleware/issues)<!-- CI, Quality & Security -->
---

<!-- Runtimes & Compatibility -->

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-F38020?logo=cloudflareworkers&logoColor=white)
![Web Standards](https://img.shields.io/badge/Web%20Standards-Fetch%20API-0284c7)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fworkers-middleware)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-workers-middleware/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The error-handling middleware for Cloudflare Workers, Pages Functions and routers built on the Fetch API.
- **Web Standards only** – Plain `Request` and `Response`, no Node.js built-ins. Checked on workerd, the Workers runtime.
- **Status, headers and body** – Answers with the error's status code, its headers (`WWW-Authenticate`, `Allow`, `Retry-After`) and its body.
- **Problem Details** – With `KitHttpErrorConfig.useProblemDetails()`, responses are RFC 9457 Problem Details sent as `application/problem+json`, including masked 500s.
- **Unknown errors masked** – With `handleUnknownErrors`, any other error becomes a 500 that reveals nothing. Errors with a 4xx `status` keep it.
- **Unknown routes** – `KitWorkersNotFoundHandler()` answers them with a 404 in the same format.
- **Composable** – `KitWorkersMiddleware(handler)` wraps a `fetch` handler; `KitWorkersErrorHandler()` and `KitWorkersNotFoundHandler()` plug into routers such as `itty-router`.
- **ES modules and CommonJS.**

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Responses](#responses)
- [Custom Formatting with KitHttpErrorConfig](#custom-formatting-with-kithttperrorconfig)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/workers-middleware http-error-kit
```

> **Peer dependency:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration.

## Usage

### 1. Worker `fetch` Wrapper (`KitWorkersMiddleware`)

```typescript
import { BadRequestError } from "http-error-kit";
import {
  KitWorkersMiddleware,
  KitWorkersNotFoundHandler,
} from "@wthek/workers-middleware";

const notFound = KitWorkersNotFoundHandler();

export default {
  fetch: KitWorkersMiddleware(
    async (request: Request, env: Env, ctx: ExecutionContext) => {
      const url = new URL(request.url);
      if (url.pathname === "/items") {
        if (!url.searchParams.get("token")) {
          throw new BadRequestError("Missing token");
        }
        return Response.json({ ok: true });
      }
      return notFound(request);
    },
    { log: true, handleUnknownErrors: true },
  ),
};
```

`env` and `ctx` are passed through to your handler unchanged.

### 2. With a Router (`KitWorkersErrorHandler`)

`KitWorkersErrorHandler()` returns `(error, request?) => Response`, and `KitWorkersNotFoundHandler()` returns `(request) => Response`, so they fit a router's error and fallback hooks. With `itty-router`:

```typescript
import { AutoRouter } from "itty-router";
import {
  KitWorkersErrorHandler,
  KitWorkersNotFoundHandler,
} from "@wthek/workers-middleware";

const router = AutoRouter({
  catch: KitWorkersErrorHandler({ handleUnknownErrors: true }),
  missing: KitWorkersNotFoundHandler(),
});

export default router;
```

### Custom Logging Example

```typescript
const onError = KitWorkersErrorHandler({
  log: (error, request) =>
    console.error(`Worker error on ${request?.url}:`, error),
  handleUnknownErrors: true,
});
```

## Options

| Option                | Type                                                       | Default | Description                                                                                                                                                                                                                                                                              |
| :-------------------- | :--------------------------------------------------------- | :------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`                 | `boolean \| ((error: unknown, request?: Request) => void)` | `false` | When `true`, logs via `console.error`. When a function is provided, receives `(error, request)`.                                                                                                                                                                                         |
| `handleUnknownErrors` | `boolean`                                                  | `false` | When `true`, answers `Error`s that aren't kit errors too: an error with a 4xx `status` keeps it (and its message when marked `expose`); anything else becomes a 500 with only the status phrase. When `false`, they are rethrown. Thrown values that aren't `Error`s always get the 500. |

## Responses

The handlers answer with what `serializeKitError()` from `http-error-kit` returns:

- **Status:** the error's status code.
- **Headers:** headers set on the error with `setHeader()` or `setHeaders()`, such as `WWW-Authenticate`, `Allow` or `Retry-After`.
- **Content type:** `application/problem+json` for Problem Details, otherwise `application/json`.
- **Body:** the error's JSON body.

```typescript
// Default
throw new NotFoundError("User not found");
// 404, application/json
// { "statusCode": 404, "message": "User not found" }

// With KitHttpErrorConfig.useProblemDetails()
throw new NotFoundError("User not found", { userId: "42" });
// 404, application/problem+json
// { "type": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
//   "title": "Not Found", "status": 404, "detail": "User not found", "userId": "42" }
```

`KitWorkersNotFoundHandler()` answers with a `NotFoundError` that has the request path (without the query string) as the Problem Details `instance`.

Without `handleUnknownErrors`, other `Error`s are rethrown: from `KitWorkersMiddleware`, the returned promise rejects and the runtime answers with a 500 of its own. Locally (`wrangler dev`, Miniflare), that response shows the error's message, so turn `handleUnknownErrors` on unless something else answers those errors.

## Custom Formatting with `KitHttpErrorConfig`

Customize the output JSON payload across all errors globally:

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    timestamp: new Date().toISOString(),
    status: statusCode,
    error: message,
    details,
  }),
);
```

## Migrating from 1.x

- **Headers:** headers set with `setHeader()` on errors such as `UnauthorizedError` are now sent (1.x dropped them unless Problem Details was on).
- **Unknown errors with `handleUnknownErrors`:** an error with a 4xx `status`, such as a router's 400 or 403, keeps its status, and its message when marked `expose`. 1.x turned every one into a 500.
- **Masked 500s under Problem Details** are Problem Details sent as `application/problem+json`. 1.x sent `{ "message", "statusCode" }` as `application/json`.
- **New:** `KitWorkersNotFoundHandler()` for unknown routes.
- **Dependencies:** `http-response-status-code` is no longer a dependency of this package. Requires `http-error-kit` 2.x.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Cloudflare Workers Error Handling Rule

- Always throw semantic error classes from `http-error-kit` (e.g., `BadRequestError`, `NotFoundError`, `UnauthorizedError`) inside Worker handlers and routes.
- Wrap the Worker `fetch(request, env, ctx)` handler with `KitWorkersMiddleware(handler, { handleUnknownErrors: true })` from `@wthek/workers-middleware`, and answer unmatched requests with `KitWorkersNotFoundHandler()`.
- With a router, pass `KitWorkersErrorHandler()` as its error hook and `KitWorkersNotFoundHandler()` as its fallback.
- Never import Node.js built-ins (`fs`, `path`, `http`) inside Workers. Set extra response headers on the error with `.setHeader(name, value)`.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/workers-middleware` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/workers-middleware). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/workers-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
