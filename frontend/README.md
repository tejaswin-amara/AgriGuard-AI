# AgriGuard AI Frontend

React + TypeScript frontend for the AgriGuard AI prototype.

## Stack

- React 19
- TypeScript 6
- Vite 8
- React Router 7
- Axios (with `429` rate-limit handling interceptor)
- Tailwind CSS 4
- i18next / react-i18next
- Biome
- Playwright (12 E2E tests)

## Application pages

The current router exposes:

| Path              | Page                        |
| ----------------- | --------------------------- |
| `/`               | Farm Intelligence Dashboard |
| `/farm`           | Farm Setup                  |
| `/soil`           | Soil Health Analysis        |
| `/disease`        | Crop Leaf Disease Inference |
| `/insights`       | Insights                    |
| `/history`        | Advisory Audit Trail        |
| `/responsible-ai` | Responsible AI              |
| `/about`          | About                       |

## Development

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
```

The build runs TypeScript compilation followed by Vite production bundling.

## Linting / formatting

```bash
npm run lint
npx biome ci .
```

## End-to-end tests

The Playwright configuration:

- targets Chromium;
- uses `tests/e2e` (12 deterministic E2E tests);
- serves the production build through Vite preview on port 4173;
- mocks selected API boundaries for deterministic tests.

Run:

```bash
npx playwright install --with-deps chromium
npx playwright test
```

## API configuration

The Axios client (`src/services/api.ts`) uses the relative base URL:

```text
/api/v1
```

It also intercepts `429 Too Many Requests` responses and surfaces user-friendly rate-limit guidance using the `Retry-After` header. `Disease.tsx` renders the top-3 confidence breakdown and explicit fallback/validation badges when available.

Both local development and Docker deployments proxy `/api/v1` to the FastAPI backend:

- **Vite dev server (`frontend/vite.config.ts`)**: proxies `/api/v1` to `http://localhost:8000` with `changeOrigin: true`.
- **Docker Nginx (`frontend/nginx.conf`)**: proxies `/api/v1/` to `http://backend:8000`, sets `client_max_body_size 11m;` (supporting up to 10 MB leaf image uploads plus multipart overhead), adds HTTP security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), and falls back to `/index.html` for SPA routes.

> **Note on `API_KEY`:** The browser client does not embed a static `X-API-Key` header. Keep `API_KEY` empty for local/Docker SPA usage, or inject authentication at a trusted server-side reverse proxy/gateway (such as the `deploy/cloudflare/` Workers blueprint) for exposed deployments.

## Current frontend limitations

The frontend is a prototype UI. It should not imply that disease or soil outputs are validated agricultural predictions.
