# AgriGuard AI frontend QA report

Date: 11 December 2026

## Result

The redesigned frontend passes the available static checks and renders all requested routes in the sandbox browser. The application correctly exposes backend unavailability instead of fabricating data.

## Static checks

| Check | Result | Evidence |
| --- | --- | --- |
| Dependency install | Pass | `npm ci` completed in `frontend/` |
| Production build | Pass | `npm run build` completed successfully |
| Biome lint | Pass | `npm run lint` completed successfully |
| TypeScript/Vite compilation | Pass | Included in the production build |
| Backend startup | Blocked by environment | Uvicorn import stopped at missing `sqlmodel` dependency |

## Browser route coverage

The sandbox browser was navigated to each requested route. The shell, active navigation state, language selector, route heading, primary controls, and empty/error states were inspected.

| Route | Observed result |
| --- | --- |
| `/` | Redesigned field overview shell and empty dashboard state render; unavailable API data is shown as an error state. |
| `/farm` | Farm registration form renders with labeled fields, crop selector, resolve action, save action, and no-plots state. Backend resolution failure remains visible as a `502` notice. |
| `/soil` | Numeric nutrient, pH, moisture, and crop inputs render with units and constraints; analysis result stays empty until the existing action is run. |
| `/disease` | Crop input, accessible image upload affordance, supported formats, upload-limit copy, and empty result state render. |
| `/insights` | Farm-dependent environmental page renders an explicit “Add a farm to explore context” state when there is no registered plot. |
| `/history` | Advisory log renders a visible backend `502` notice, zero-record count, and an honest empty state. |
| `/responsible-ai` | Governance copy, provenance vocabulary, appropriate-use guidance, and limitation language render. The long page scrolls without clipping in the browser preview. |
| `/about` | Architecture notes and provider catalogue render in a readable table with horizontal overflow protection. |

The browser console showed no JavaScript console output after loading the inspected routes.

## Responsive review

The responsive rules were reviewed directly in `index.css` and cover the requested desktop, tablet, and mobile ranges:

- Desktop uses the persistent 252px sidebar and two-column analytical layouts.
- Intermediate widths collapse the dashboard hero and split layouts and reduce metric columns.
- At 760px and below, navigation becomes a horizontally scrollable icon row, page content receives mobile padding, forms and information cards become single-column, charts stack their summary, metrics use two columns, and action buttons expand to the available width.
- The document sets `min-width: 320px`, so the layout has a defined floor for narrow phones.
- Tables use an overflow wrapper instead of forcing unreadable cells into the viewport.

A separate Playwright screenshot pass was attempted for 390px evidence, but the sandbox does not have the Playwright Chromium binary installed. No screenshot claim is made from that failed attempt.

## Accessibility review

The inspected routes expose visible form labels and meaningful button text. The shared components add semantic roles for status and alert notices, accessible names for the field map and forecast chart, visible focus rings for form controls, keyboard-native links and selects, and reduced-motion handling.

The shell language selector is labeled for screen readers. The field selector has a visually hidden label. The SVG field map is accompanied by an accessible image label and visible legend.

## Known limitations

- Live API-backed success, loading completion, and populated result states were not verified because the sandbox lacks the backend `sqlmodel` dependency.
- The browser preview therefore shows empty states or honest `502` notices for backend-dependent views.
- Mobile layout was verified from the CSS rules and mobile-specific breakpoint design, but an automated 390px screenshot could not be captured because the local Playwright browser binary is absent.
- No frontend dependency or backend contract was changed to work around these environment limitations.
