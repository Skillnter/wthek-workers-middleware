# Official @wthek Extension – Cloudflare Workers Middleware for `http-error-kit`

**Seamless Cloudflare Workers & Web Fetch API Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware ensures that all `http-error-kit` errors are properly formatted and returned as Web Standard `Response` objects in V8 isolates._

> 💡 What the HEK?! Need a zero-Node-dependency way to manage `http-error-kit` error responses in Cloudflare Workers & Pages Functions? `@wthek/workers-middleware` has got you covered!

<!-- Package, Size & License -->
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fworkers-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/workers-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fworkers-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/workers-middleware)](https://bundlejs.com/?q=@wthek/workers-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-2-brightgreen.svg)](https://www.npmjs.com/package/@wthek/workers-middleware)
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

- **Official `http-error-kit` Extension** – The recommended error-handling middleware for Cloudflare Workers & Pages Functions.
- **Zero Node.js Built-ins** – Pure Web Standard `Request` / `Response` for V8 isolates.
- **RFC 7807 / 9457 Ready** – Preserves `application/problem+json` headers and custom headers via `KitHttpError.toResponse()`.
- **Composable** – Use `KitWorkersMiddleware(handler)` for `fetch` handlers or `KitWorkersErrorHandler()` for routers like `itty-router`.
- **`handleUnknownErrors` Option** – Optionally catch non-Kit errors and return structured `500` JSON responses.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/workers-middleware
```

## Usage

### 1. Worker `fetch` Wrapper (`KitWorkersMiddleware`)

```typescript
import { KitHttpError } from "http-error-kit";
import { BAD_REQUEST } from "http-response-status-code";
import { KitWorkersMiddleware } from "@wthek/workers-middleware";

export default {
  fetch: KitWorkersMiddleware(
    async (request: Request) => {
      const url = new URL(request.url);
      if (!url.searchParams.get("token")) {
        throw new KitHttpError(BAD_REQUEST, "Missing token");
      }
      return Response.json({ ok: true });
    },
    { log: true, handleUnknownErrors: true },
  ),
};
```

### 2. Standalone Handler (`KitWorkersErrorHandler`)

```typescript
import { KitWorkersErrorHandler } from "@wthek/workers-middleware";

const onError = KitWorkersErrorHandler({
  log: (err, req) => console.error(`Worker error on ${req?.url}:`, err),
  handleUnknownErrors: true,
});
```

## Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `log` | `boolean \| ((error: unknown, request?: Request) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives `(error, request)`. |
| `handleUnknownErrors` | `boolean` | `false` | When `true`, non-Kit errors return a structured 500 JSON `Response` instead of rethrowing. |

## AI Agent Integration

```markdown
### Cloudflare Workers Error Handling Rule
- Wrap Worker `fetch(request, env, ctx)` handlers with `KitWorkersMiddleware` from `@wthek/workers-middleware`.
- Never import Node.js built-ins (`fs`, `path`, `http`) inside Workers; throw `http-error-kit` errors directly.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/workers-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
