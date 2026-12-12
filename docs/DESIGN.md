# AgriGuard AI frontend design

## Product direction

AgriGuard is a field-intelligence workspace for moving from a location and field reading to a traceable next question. The redesign keeps the product distinct from the reference products by combining a botanical field palette with editorial typography, compact scientific labels, and explicit data-state language.

The interface is intentionally calmer than a generic SaaS dashboard. Each page has one clear working question, one dominant action, and a visible empty or unavailable state when the backend cannot provide a result.

## Visual system

### Colour

- Deep botanical greens anchor navigation, primary actions, and high-confidence context.
- Warm ivory and off-white surfaces keep long analytical pages readable.
- Moss marks positive or usable state.
- Clay marks errors, attention, and inference limitations.
- Amber marks warnings and stale or incomplete context.
- Muted sky blue is reserved for environmental context.
- Graphite carries primary text and is paired with softened secondary text for hierarchy.

The CSS custom properties live in `frontend/src/index.css`. The system avoids decorative gradients and uses borders, small shadows, and tonal surfaces to create depth.

### Typography

- Fraunces is used for page titles, hero statements, and important measured values.
- DM Sans is used for interface copy, controls, and explanatory text.
- DM Mono is used for provenance, units, labels, version strings, and data-state vocabulary.

This pairing makes the product feel field-oriented and editorial while keeping measurements and metadata easy to scan.

## Information architecture

The shell groups the existing routes into three working areas:

- **Workspace:** overview, farm plots, and environmental context.
- **Analysis:** soil health, crop condition, and advisory history.
- **Governance:** responsible AI and platform notes.

The desktop shell uses a persistent dark sidebar and a sticky contextual top bar. At mobile widths the sidebar becomes a horizontally scrollable icon navigation row, the top bar reduces to route context and language selection, and multi-column layouts collapse to a single readable column.

## Reusable patterns

`frontend/src/components/ui.tsx` contains the shared visual vocabulary:

- `Surface` for bordered analytical panels.
- `PageHeading` and `SectionEyebrow` for consistent page hierarchy.
- `StatusPill` and `DataBadge` for semantic state and provenance.
- `MetricTile` for measured values with units and helpers.
- `FieldMap` for the schematic field context layer.
- `ForecastChart` for a readable seven-day series with axes-by-position, labels, and units.
- `RiskOverview` and `RiskSignalRow` for explanation-first risk presentation.
- `Notice`, `LoadingState`, and `EmptyState` for honest system states.
- `QuickAction`, `InlineLink`, and `DataList` for route-to-route movement and compact evidence.

The interface uses Lucide icons for controls and status cues. Icons are paired with visible labels or accessible names; emoji are not used as interface decoration.

## Data communication rules

The frontend preserves backend metadata instead of smoothing it away. Where available, screens expose provider name, data quality, freshness, synthetic status, model provenance, field-validation limitation, and citations. When a service is unavailable, the user sees the returned error notice or a clear unavailable state. The UI does not invent a successful analysis.

The responsible-AI route defines the shared vocabulary for `Fresh`, `Cached / stale`, `Weather model`, `Historical climate`, `ML prediction`, and `Synthetic`. The same language appears near workflows where a user could otherwise mistake an inference for a measurement.

## Route treatment

- `/` presents the selected field context, metrics, forecast, map, risk signals, and next actions.
- `/farm` treats registration as the geographic anchor for all later context.
- `/soil` foregrounds units, user-provided readings, and the laboratory-report limitation.
- `/disease` treats image upload as screening and keeps the field-validation limitation visible.
- `/insights` groups weather, climate, terrain, biodiversity, and news around a selected farm.
- `/history` makes generated advisories readable as a reasoning trail with source and limitation metadata.
- `/responsible-ai` makes provenance, uncertainty, evidence, and appropriate use inspectable.
- `/about` documents the current React/FastAPI architecture and provider catalogue.

## Responsive and accessibility choices

The CSS includes a 760px mobile breakpoint and a 1120px intermediate layout. Forms switch to one column, charts stack their summary below the plot, metric tiles use two columns, and action buttons expand to usable touch widths. Tables retain their minimum readable width inside an overflow container.

Inputs have visible labels and focus rings. Hidden labels are only used where a visible nearby label would be redundant, such as the farm selector and language selector. Status and error notices use semantic `status` or `alert` roles. Reduced-motion users receive shortened transitions and disabled continuous animation through `prefers-reduced-motion`.

## Reference translation

The implementation borrows interaction principles rather than identity: field context and layer thinking from agricultural and geospatial tools, restrained hierarchy and spacing from premium software, and annotation/provenance discipline from scientific visualization. Brand, copy, palette, component names, and layout composition remain AgriGuard-specific.
