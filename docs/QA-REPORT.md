# AgriGuard AI frontend QA report

Date: 12 December 2026

## Result

The frontend hardening changes pass the available static checks and the complete Chromium regression suite. The application preserves honest empty, unavailable, partial-failure, and retry states when the backend is not running.

## Static checks

| Check | Result | Evidence |
| --- | --- | --- |
| Biome CI | Pass | `npx biome ci .` completed successfully |
| Production build | Pass | `npm run build` completed successfully with TypeScript and Vite |
| Chromium browser install | Pass | `npx playwright install --with-deps chromium` completed |
| Playwright regression suite | Pass | `npx playwright test`: 8 passed |
| Backend pytest | Blocked by environment | `pytest` is not installed in the sandbox |
| Backend Ruff | Blocked by environment | `ruff` is not installed in the sandbox |

The backend provider fixture was corrected to include the required `GeocodedLocation.name` field. The backend suite still needs to run in CI or an environment with the repository’s Python dependencies.

## Browser coverage

The eight Playwright tests cover:

- A successful empty farm response rendering the dashboard onboarding state.
- Farm API failure staying distinct from a genuine empty farm list and exposing Retry.
- Blank soil measurements being rejected before submission.
- All Farms and individual farm advisory filters.
- Successful environmental data remaining navigable when another provider fails.
- Disease preview replacement after a new image is selected.
- Hindi and Telugu navigation labels.
- Mobile navigation link naming and horizontal overflow behavior at 390px.

The suite ran against the production preview server at Chromium desktop defaults. Provider-dependent insight requests that were intentionally not mocked logged expected proxy connection-refused messages because the backend was not running; the test still passed because the UI preserves partial failure states.

## Responsive and accessibility review

The stylesheet was reviewed for the requested desktop, tablet, and mobile breakpoints. The persistent desktop sidebar collapses into a mobile navigation row. Dashboard and analytical grids collapse at intermediate widths. Forms, metrics, action controls, charts, and tables have narrow-screen layouts, and tables retain horizontal overflow protection.

The implementation includes visible focus indicators, semantic alert and status regions, accessible labels for selectors and navigation, keyboard-aware tabs, chart labels plus a table equivalent, mobile navigation names, and reduced-motion handling. The field map exposes a descriptive accessible label and a visible disclaimer that it is illustrative and not georeferenced.

## Routes and dead code

The following routes were inspected through the existing application architecture: `/`, `/farm`, `/soil`, `/disease`, `/insights`, `/history`, `/responsible-ai`, and `/about`. `Home.tsx` was not referenced by the router and was removed. The root route continues to use `Dashboard.tsx`.

## Remaining limitations

Live backend success states, real provider payloads, and backend tests were not executed in the sandbox because the backend Python dependencies are unavailable. Existing CI checks on PR #114 were from the earlier commit and showed failures in `backend-test` and `frontend-test`; the fixes in this branch require the pushed commit and a new CI run before those results can be evaluated.
