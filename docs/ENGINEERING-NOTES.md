# AgriGuard AI frontend engineering notes

## Scope

This pass redesigns the React frontend while preserving the existing application architecture, route set, API service layer, response types, and backend contracts.

Routes preserved:

- `/`
- `/farm`
- `/soil`
- `/disease`
- `/insights`
- `/history`
- `/responsible-ai`
- `/about`

## Implementation shape

The redesign is implemented with the existing React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, i18next, and Lucide React stack. No new frontend dependency was introduced.

The main additions are:

- `frontend/src/components/ui.tsx` for shared visual primitives and field-intelligence visualizations.
- A redesigned `Layout.tsx` shell with grouped navigation, contextual route title, language selector, system status, and responsive behavior.
- A design system in `frontend/src/index.css` using CSS custom properties and media queries.
- Expanded English, Hindi, and Telugu resources in `frontend/src/i18n/index.ts`.

The page components continue to call the existing service modules. The service boundary remains the source of truth for response shapes and failure behavior.

## API and state behavior

Existing services remain in use:

- `farmService`
- `locationService`
- `weatherService`
- `environmentService`
- `providerService`
- `newsService`
- `biodiversityService`
- `diseaseService`
- `soilService`
- `advisoryService`

The redesign does not add mock success responses. Loading, unavailable, empty, stale, cached, and error states are rendered from the existing state flow. The browser preview showed `Request failed with status code 502` where the backend was not available. That message remains visible in the interface.

## Form and interaction decisions

Farm setup keeps the existing location-resolution and save flow. Soil analysis keeps numeric inputs and target crop input. Crop condition keeps the existing image upload and analysis endpoint. The new presentation adds clearer labels, units, helper copy, focus styling, and limitations without changing payload semantics.

The field map is a schematic SVG context layer. It is not presented as a live satellite map. This keeps the frontend honest when map tiles or geospatial data are unavailable.

## Configuration

`frontend/vite.config.ts` retains the existing API proxy and adds the ephemeral preview host to `server.allowedHosts`. This is needed for browser QA through the sandbox forwarding URL and does not alter the production API contract.

## Local verification

From `frontend/`:

```bash
npm ci
npm run build
npm run lint
npm run dev
```

The first three commands passed during this implementation. The dev server was run on port 5173. A bounded backend startup attempt was also made with the repository’s documented Uvicorn command, but this sandbox does not have the backend `sqlmodel` dependency installed, so live API verification could not proceed.

## Delivery branch

The redesign is prepared on:

```text
feat/agriguard-frontend-redesign
```

The final commit is recorded after the documentation and QA report are added.
