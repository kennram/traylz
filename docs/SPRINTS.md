# TRAYLZ — MVP DEVELOPMENT SPRINTS & ROADMAP

## Project Guardrails (Apply to All Sprints)
- **Native Stability:** Never modify `ios/`, `android/`, or native `app.json` settings so the existing iOS Dev Client build (`ViroReactStarterKit`) remains intact without requiring Xcode rebuilds.
- **Editorial Minimalism:** Deep obsidian (`#0A0A0C`) backgrounds, crisp white uppercase typography, and electric cyan (`#38E8E1`) accents. Keep photography bright and unobstructed; never expose raw GPS coordinates, rights metadata, or internal dev labels in the UI.
- **Fresh Sessions:** Run each sprint in a clean Antigravity session (`+ New Session`) reading only the specified files to minimize token consumption.

---

## Sprint 1: Headless Knowledge Graph & Seed Data *(Completed)*
**Goal:** Establish a strongly-typed, UI-agnostic cultural graph engine with built-in IP/rights governance and 3 intersecting Dublin trails.

- **Deliverables:**
  - `src/core/graph/types.ts`: Core entities (`Category`, `Place`, `Person`, `Work`, `Event`, `Trail`), `RightsInfo` (`public_domain`, `placeholder`, `cleared`, `restricted`), `content_status`, `narration_tracks`, and `wayfinder_theme`.
  - `src/core/graph/dublinSeedGraph.ts`: Seeded `Literature`, `Music`, and `Film` categories with 3 intersecting Dublin trails (*James Joyce's Ulysses*, *Phil Lynott & Dublin Rock*, *Once — Dublin Buskers*), real Dublin landmarks, 1 Hidden Gem at Sweny's Pharmacy, and cross-category shared-location edges.
  - `src/core/graph/graphEngine.ts` & `index.ts`: Pure query helpers (`getCategories`, `getTrailsByCategory`, `getTrailStops`, `getCrossroadsConnections`).

---

## Sprint 2: Minimalist 2D Editorial UI Funnel *(Completed & Polished)*
**Goal:** Build a photography-first, low-cognitive-load browsing experience from Category Home to Trail Detail.

- **Deliverables:**
  - `app/(tabs)/index.tsx`: Minimalist `#0A0A0C` top bar with centered cyan `TRAYLZ` logo + edge-to-edge full-width photographic category banners (`EXPLORE`, `MUSIC`, `LITERATURE`, `FILM`) with bottom-left titles only.
  - `app/(tabs)/_layout.tsx`: Icon-only dark floating bottom navigation bar.
  - `app/category/[slug].tsx`: Category drill-down screen with `<` back navigation and full-width figure/trail cards (`OPEN TRAIL` CTA).
  - `app/dossier/[trailId].tsx`: `SafeAreaView`-wrapped portrait screen with top-right Star Favourite toggle, clean framed figure portrait with bottom gradient fade, concise 2-sentence bio with cyan work highlights, centered `START TRAIL` pill button, `► WATCH TRAILER` preview modal, and a collapsible `POINTS OF INTEREST` accordion (hidden by default, no raw GPS or rights metadata).

---

## Sprint 3: Spatial Engine, Indoor Desk Simulator & Active Walk HUD *(Up Next)*
**Goal:** Enable "heads-up" trail navigation, proximity detection, and cross-trail Knowledge Graph pivots—with an Indoor GPS Simulator so the entire experience can be tested from a desk.

- **Deliverables:**
  - `src/core/spatial/LocationSimulatorContext.tsx`: Haversine distance (meters), compass bearing (degrees), and three-tier proximity state (`far` > 100m, `approaching` 25–100m, `arrived` < 25m), plus an **Indoor Desk Simulator** slider/stepper to scrub virtual GPS coordinates between stops.
  - `app/(tabs)/active.tsx`: Battery-friendly "Heads-Up" walking screen showing current stop, distance radar, proximity badge, story teleprompter / simulated audio timer, a prominent `ENTER AR MODE` trigger, and a collapsible Indoor GPS Simulator drawer at the bottom.
  - `src/components/CrossroadsModal.tsx`: Clean end-of-stop overlay surfacing max 2 intersecting trails from other categories with 12-word `hook_line` teasers and a `PIVOT TRAIL` button.

- **Antigravity Prompt:**
  ```text
  Read ONLY `src/core/graph/types.ts` and `src/core/graph/graphEngine.ts`. Do NOT touch `ios/`, `android/`, or native `app.json` settings.

  Build the location engine, Indoor Desk Simulator, and "Heads-Up" Active Trail screen:
  1. `src/core/spatial/LocationSimulatorContext.tsx`: Calculate Haversine distance (meters), compass bearing (degrees), and three-tier proximity (`'far'` > 100m, `'approaching'` 25–100m, `'arrived'` < 25m). Include an "Indoor Desk Simulator" mode (enabled by default for dev testing) with a slider and step buttons to scrub virtual GPS coordinates between stops along the active Dublin trail.
  2. `app/(tabs)/active.tsx`: Battery-friendly "Heads-Up" walking screen showing current stop, distance radar, proximity tier badge, teleprompter story card / simulated audio timer, a prominent `ENTER AR MODE` button, and a collapsible Indoor GPS Simulator drawer at the bottom so I can test proximity triggers from my desk.
  3. `src/components/CrossroadsModal.tsx`: Clean modal triggered at the end of a stop showing max 2 cross-trail connections with 12-word `hook_line` teasers and a `PIVOT TRAIL` button.