# Cloudflare Workers Static Assets + API Proxy Blueprint

This directory provides a zero-secret reference deployment for serving the built Vite React SPA (`frontend/dist`) on Cloudflare Workers Static Assets while proxying `/api/*` requests to a separately hosted FastAPI backend and injecting `X-API-Key` server-side.

## Files

- `wrangler.jsonc`: Configures `not_found_handling: "single-page-application"` and `run_worker_first: ["/api/*"]`.
- `worker.ts`: Forwards `/api/*` requests to `env.BACKEND_ORIGIN` and injects `X-API-Key: env.AGRIGUARD_API_KEY` when configured.

## Setup (Reference)

1. Build the frontend bundle from `frontend/`:
   ```bash
   cd frontend && npm ci && npm run build
   ```
2. Update `vars.BACKEND_ORIGIN` in `deploy/cloudflare/wrangler.jsonc` (or pass `--var BACKEND_ORIGIN:https://your-backend.example.com`) to point at your FastAPI backend origin.
3. Set the backend API key as a Cloudflare Worker secret (never commit it):
   ```bash
   npx wrangler secret put AGRIGUARD_API_KEY --config deploy/cloudflare/wrangler.jsonc
   ```
4. Deploy with Wrangler:
   ```bash
   npx wrangler deploy --config deploy/cloudflare/wrangler.jsonc
   ```
