# AgriGuard AI frontend engineering notes

## Scope

This follow-up hardens the existing React redesign without changing the route set, API response contracts, visual direction, or dependency stack. The active routes are `/`, `/farm`, `/soil`, `/disease`, `/insights`, `/history`, `/responsible-ai`, and `/about`.

The unused `frontend/src/pages/Home.tsx` was removed. The root route is implemented by `Dashboard.tsx`.

## Reliability and data-state behavior

The frontend now distinguishes loading, successful data, successful empty responses, partial provider failure, complete failure, and retry states. Farm loading errors remain separate from an empty farm list. Dashboard context requests and farm-dependent page requests use `AbortController`, so stale responses cannot replace newer selections.

`Insights.tsx` uses `Promise.allSettled` and retains successful weather, climate, environmental, biodiversity, and news responses when another provider fails. API health is read from `/api/v1/health`, and the shell shows the returned healthy or degraded state.

Provenance and freshness labels are data-driven. Missing metadata is shown as `Unavailable`. The field map is an illustrative SVG and states that it is not georeferenced or sensor-derived. Coordinates use the actual sign of latitude and longitude when rendered as hemispheres.

Forecast rendering derives its vertical scale from returned values, includes numerical axis labels, marks minimum and maximum series, and provides an accessible daily table. Soil inputs begin blank, reject non-finite values, and validate required ranges. Disease preview object URLs are revoked on replacement, removal, and unmount. Editing a farm location invalidates prior geocoding results.

## Accessibility and localization

Shared notices use status or alert roles. The shell, selectors, mobile navigation, tabs, charts, tables, forms, and focus states have accessible names or semantics. Insight tabs support left and right arrow navigation and update `aria-selected`, `aria-controls`, and roving tab focus.

English, Hindi, and Telugu resources cover the navigation, shell status labels, language control, and API status wording. The existing i18next setup remains the localization boundary.

## Backend fixture correction

The partial-provider-failure test now supplies the required `GeocodedLocation.name` field. No backend runtime behavior or API contract was changed.

## Verification

From `frontend/`:

```bash
npx biome ci .
npm run build
npx playwright install --with-deps chromium
npx playwright test
```

The Biome gate, production build, and all 8 Chromium E2E tests passed in the sandbox. The E2E suite covers successful empty farms, farm API failure, soil validation, All Farms filtering, partial environmental provider failure, disease preview replacement, Hindi/Telugu navigation labels, and mobile navigation naming.

Backend `pytest` and `ruff` were not available in the sandbox because those Python packages are not installed. The known provider-test fixture issue was corrected for CI. Existing API contracts and dependency versions were preserved.

## Delivery branch

Changes are prepared on `feat/agriguard-frontend-redesign` for the existing open PR #114. The PR remains open and is not merged by this work.
