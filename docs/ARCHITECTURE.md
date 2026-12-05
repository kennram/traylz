# PROJECT DIRECTIVE: BUILD "TRAYLZ" — SMART TOURISM AR & CULTURAL KNOWLEDGE GRAPH APP

## CONTENT STRATEGY, CMS EVOLUTION & RIGHTS GOVERNANCE

### 1. Two-Stage Content & CMS Strategy
- **Stage 1 — MVP (Sprints 1–4): Local TypeScript Seed ("Baked-In Content")**
  - All Dublin trails, stops, portraits, and draft scripts live inside `src/core/graph/dublinSeedGraph.ts`.
  - **Why:** Zero server setup, instant offline testing, zero token waste on backend plumbing, and immediate Metro hot-reloads on physical test devices.
  - **Abstraction Boundary:** All UI and AR screens query data exclusively through `src/core/graph/graphEngine.ts`, never directly from raw seed arrays.
- **Stage 2 — Scaling (Phase 3): Supabase CMS & Spatial Backend**
  - Migrate the exact TypeScript schema to **Supabase** (PostgreSQL + PostGIS + Apache AGE + Storage).
  - **Visual CMS:** Use Supabase's built-in Table Editor as the editorial CMS for writers, historians, and curators to add trails, upload audio/3D `.glb` assets, and manage publication states without App Store updates.
  - **Swap-In Migration:** Replace the internal data source inside `graphEngine.ts` with `@supabase/supabase-js` queries—leaving all React Native screens and ViroReact AR scenes untouched.

### 2. Phased IP & Rights Management Evolution
- **MVP (Lightweight Schema Slot):**
  - Include a lightweight `rights_status` (`'public_domain' | 'placeholder' | 'cleared' | 'restricted'`) and optional `attribution_text` on `Person`, `Work`, `Event`, and individual `content_blocks`.
  - Allows immediate prototyping with public-domain historical figures (e.g., Bram Stoker, Oscar Wilde) alongside clearly flagged `placeholder` entries for modern artists until estates/labels are cleared.
- **Scale / Phase 3 (Full Rights Governance Engine):**
  - Expand `RightsMetadata` in Supabase to enforce commercial license expiration dates (`expires_at`), territory locks (`ireland_only` | `eu_uk` | `global`), automatic photographer/archive credit footers, and production gating (`is_publishable: boolean`) so un-cleared or expired media automatically falls back to text/silhouette cards in live builds.

## 0. CRITICAL WORKSPACE GUARDRAILS (READ FIRST)
- **Existing Native Dev Client:** This repository (`~/traylz`) already has a working native iOS Custom Development Client (`ViroReactStarterKit`) compiled and running on a physical iPhone 18 Pro via Metro (`npx expo start --dev-client`).
- **Do NOT break native compatibility:** Preserve all existing native configurations in `ios/`, `android/`, and `app.json` (bundle identifier, ViroReact plugins, camera/location Info.plist permissions). Only update display `name` to `"Traylz"` if safe without requiring `expo prebuild --clean`.
- **JS-Only Hot-Reload Priority:** Use pure JS/TypeScript libraries or packages already installed (or JS-only packages) so the updated app hot-reloads immediately onto the running iPhone dev client without requiring an Xcode rebuild. Do NOT add native map SDKs that require new CocoaPods linking unless abstracted behind a fallback view.

---

## 1. PRODUCT VISION & CORE CONCEPT
Build **Traylz**, a location-based Augmented Reality (AR) and spatial audio smart tourism mobile application that transforms cities and towns into an interactive "open-air living museum." 
- Users browse high-level cultural categories (*Explore*, *Music*, *Literature*, *Film*, *History*), select iconic figures or curated trails in their area (e.g., *Hozier*, *Lisa Hannigan*, *Phil Lynott* under Music; *Bram Stoker*, *Oscar Wilde*, *James Joyce* under Literature), inspect a visual dossier (with trailer preview and favouriting), and follow physical trails across real-world landmarks (pubs, town squares, cathedrals, alleys).
- At each location, users walk hands-free with audio/radar guidance and have the option to **Enter AR Mode** to experience spatial AR overlays ("Then vs. Now" archival overlays, floating 3D `.glb` artifacts, interactive hotspots) and collect "Hidden Gems" (easter eggs/deep lore).
- **Core Differentiator (The Knowledge Graph):** Unlike linear audio tours, Traylz is powered by an interconnected Knowledge Graph. Places act as spatial magnets linking different eras and disciplines. At any stop, users can discover cross-trail connections (e.g., standing at a pub on a *1970s Rock Trail* and discovering a *1920s Modernist Poet* from the *Literature* category wrote there) and pivot dynamically onto a new thread, or explore their unlocked web in a post-walk Field Journal.

---

## 2. VISUAL IDENTITY & EDITORIAL UX FLOW (MOCKUP-ALIGNED)
Design **Traylz** with a sleek, dark-mode editorial museum aesthetic matching these exact visual conventions:
- **Color Palette:** Deep obsidian black background (`#0A0A0C`), dark translucent floating overlays (`rgba(10, 10, 12, 0.85)`), crisp white uppercase geometric typography, and signature **electric cyan/teal accents (`#38E8E1`)** for the `TRAYLZ` wordmark, active icons, favourite stars, highlighted works, and primary action buttons.
- **Floating Bottom Navigation Bar:** Translucent dark floating bar (`rgba(10, 10, 12, 0.9)`) with 5 minimalist white/cyan outline icons: **Home (Categories)**, **Saved / Favourites**, **Active Trail / Map Pin**, **Search**, and **Field Journal / Profile**.
- **Core 4-Step Editorial User Funnel + "Heads-Up" AR Guardrails:**
  1. **Step 1 — Category Home Screen (`Home` Tab):** Top header with geometric `TRAYLZ` cyan wordmark + weather/location indicator. Full-width, edge-to-edge stacked photographic banners (`height: ~190px`, zero horizontal padding, subtle bottom dark gradient overlay) with clean white uppercase titles in the bottom-left corner: `EXPLORE` (Nearby Radar), `MUSIC`, `LITERATURE`, `FILM`, and `HISTORY`.
  2. **Step 2 — Category Drill-Down Screen:** Header showing `<` back button, centered uppercase category title (e.g., `MUSIC` or `LITERATURE`), and a `Categories ▼` quick-switcher dropdown. Displays an `EXPLORE` nearby radar banner followed by edge-to-edge full-width portrait banners of featured figures/trails in the user's area (e.g., under **Music**: *Hozier*, *Lisa Hannigan*, *Phil Lynott / Thin Lizzy*; under **Literature**: *Oscar Wilde*, *Bram Stoker*, *James Joyce*), showing distance, offline pre-fetch toggle, and `access_hours` warnings if indoor stops are closed at night.
  3. **Step 3 — Trail / Figure Dossier Screen:** Full-bleed dramatic portrait hero image with top `<` back and share buttons, large uppercase figure/trail name (e.g., `BRAM STOKER`), cyan outlined Star Favourite toggle (triggering a crisp cyan `"ADDED TO FAVOURITES"` overlay state), concise 2–3 sentence bio/trail summary with cyan-highlighted key works (e.g., *Dracula*, *Ulysses*), a pill-shaped cyan-outlined **`START TRAIL`** button, and a **`► WATCH TRAILER`** preview modal trigger below it.
  4. **Step 4 — Active Walk & Optional AR Mode ("80% Walking / 20% Lens"):**
     - **Ambient "Heads-Up" Navigation (`Active Trail` Tab):** Tapping **`START TRAIL`** launches a battery-friendly pocket/radar HUD with minimalist compass/distance radar, three-tier proximity state (`far > 100m`, `approaching 25–100m`, `arrived < 25m`), teleprompter/audio playback bar, proximity haptics at a 35m–50m geofence, and a prominent **`ENTER AR MODE`** button.
     - **AR Lens View (`ViroARSceneNavigator`):** Tapping **`ENTER AR MODE`** opens the live AR camera with floating 3D cyan/obsidian wayfinding beacons and modular AR cards (`ViroNode`, `ViroText`, `ViroFlexView`, `ViroQuad`), a **"Time-Window" opacity slider** for "Then vs. Now" archival photo overlays, collectible glowing **Hidden Gems**, and a **Degraded Precision Fallback** (plane-placed diorama or 2D Magic Window mode).
     - **Crossroads Modal (Progressive Disclosure):** At the end of a stop, cap on-street graph suggestions to **maximum 2 curated connections** (`connection_weight` sorted) with punchy 12-word `hook_line` teasers so users aren't overwhelmed on the street. Allow them to *Save Thread* or *Pivot Trail* across categories immediately.
  5. **Step 5 — Field Journal, Favourites & Search Tabs:**
     - **Saved / Favourites Tab:** Quick-launch grid/list of favourited figures, saved threads, and offline-cached trails.
     - **Search Tab:** Instant filter across categories, people, works, and Dublin landmarks.
     - **Field Journal Tab:** Post-walk node-and-edge Knowledge Graph visualizer showing collected gems, visited places, historical dossiers, `veracity_tier` badges (`verified_historical`, `oral_history`, `urban_legend`), and external research links (Wikidata/MusicBrainz).

---

## 3. ARCHITECTURAL PRINCIPLES (MODULAR & CONTENT-ADAPTABLE)
Design the codebase with a **strictly decoupled, headless spatial architecture** so the mobile MVP can expand to **Meta AI/HUD glasses**, **Apple visionOS**, and **Android XR**, AND allow the creator to swap story formats and media types later without refactoring:
1. **Separation of Concerns:** Keep the Knowledge Graph (`/src/core/graph`), Spatial & Proximity Engine (`/src/core/spatial`), and Story Playback Controller completely decoupled from the UI/AR rendering layer.
2. **Modular, Evolving Content Blocks (`content_blocks`):** Because narratives and media formats are still evolving, every `Event` stop must support an ordered `content_blocks: ContentBlock[]` array (`'audio_narration' | 'archival_overlay' | 'story_card' | '3d_artifact' | 'ambient_soundscape' | 'draft_placeholder'`) alongside `content_status: 'draft' | 'outline' | 'published'`. The UI and AR scene must dynamically render whichever blocks exist on a stop and display graceful `"Draft / Placeholder Ready"` cards when media URLs are `null`.
3. **Tiered Multi-Modal Asset Slots:** Every stop/event supports graceful hardware fallback via three asset tiers:
   - `audio_narration` (Baseline for phones in pocket & audio-first AI glasses)
   - `tier_2d_overlay` (Archival photos/text cards for handheld screens & HUD glasses)
   - `tier_3d_glb` (Open-standard `.glb` 3D models for full mobile AR & XR headsets)
4. **Future-Proofed Narrator Architecture:** Store `script_text` and `script_outline` alongside a `narration_tracks` dictionary keyed by `narrator_id` (e.g., `{"default": null, "historian": null, "local_storyteller": null}`) so multi-narrator/AI voice switching can be added later without schema migrations.
5. **Event-Driven Interaction Abstraction:** Route user actions through device-agnostic domain events (`ON_SELECT_CATEGORY`, `ON_TOGGLE_FAVOURITE`, `ON_START_TRAIL`, `ON_ENTER_AR`, `ON_ENTER_GEOFENCE`, `ON_INSPECT_GEM`, `ON_PIVOT_TRAIL`, `ON_COLLECT_STAMP`, `ON_SWITCH_CONTENT_MODE`) so touch taps, voice commands, or wearable gestures trigger identical state transitions.

---

## 4. TECH STACK & DEV PIPELINE
- **Frontend & AR Client:** React Native + Expo Router (`app/` directory) + **ViroReact** (`@reactvision/react-viro`).
- **Spatial Anchoring & Fallbacks:** `@reactvision/react-viro` with **tiered fallbacks** (GPS Geofence + Compass Bearing $\rightarrow$ Tabletop/Plane surface placement $\rightarrow$ 2D Magic Window mode).
- **Audio & Location:** `expo-location` (with indoor simulated route scrubber) and clean audio player controller abstraction (gracefully handling `null`/unrecorded tracks with simulated playback timer + transcript teleprompter mode + trailer preview modal so UX can be tested before final audio/video is recorded).
- **Backend & Database:** **Supabase (PostgreSQL)** with **PostGIS** and **Apache AGE** schema/seed files in `/supabase/`, backed by a rich local TypeScript Knowledge Graph adapter so the app runs offline/out-of-the-box with zero API keys required.

---

## 5. KNOWLEDGE GRAPH DATA MODEL (POSTGRESQL + APACHE AGE + LOCAL TS ADAPTER)
Implement these core Node types and Edge relationships:
- **`Category`:** `id`, `slug` (`explore` | `music` | `literature` | `film` | `history`), `title`, `banner_image_url`, `sort_order`.
- **`Place`:** `id`, `name`, `city`, `extant_status` (`standing` | `demolished` | `plaque_only`), `historical_aliases` (JSON array with date ranges), `access_hours`, `lighting_sensitivity`, `spatial_anchors` (`{ gps: {lat, lng, alt, geofence_radius_m}, vps: {arcore_vps_id, reactvision_vps_id}, fallback_image_target }`).
- **`Person`:** `id`, `name`, `category_id`, `disciplines` (array), `portrait_image_url`, `bio_summary`, `trailer_video_url`, `external_ids` (`{ wikidata, musicbrainz }`).
- **`Work`:** `id`, `title`, `release_year`, `medium`, `media_links`.
- **`Event`:** `id`, `title`, `fuzzy_date` (`{ start, end, precision, display }`), `veracity_tier` (`verified_historical` | `oral_history` | `urban_legend`), `is_hidden_gem` (boolean), `content_status` (`draft` | `outline` | `published`), `hook_line`, `script_outline`, `script_text`, `narration_tracks` (JSON map), `content_blocks` (modular array of typed media/story blocks), `ar_assets` (`{ tier_2d_overlay, tier_3d_glb, rights_metadata }`).
- **`Trail`:** `id`, `title`, `category_id`, `featured_person_id`, `theme`, `hero_image_url`, `estimated_duration_min`, `distance_km`, `narrator_profiles`.
- **Edges:** `(:Person)-[:PERFORMED_AT|WROTE|INFLUENCED_BY {connection_weight, hook_line}]->(...)`, `(:Event)-[:OCCURRED_AT]->(:Place)`, `(:Trail)-[:FEATURES_STOP {sequence_order}]->(:Event)`.

---

## 6. EXECUTION PLAN — BUILD IN THIS ORDER
Execute step-by-step and verify each milestone before moving to the next:
1. **Modular Architecture Setup:** Create `/src/core/graph`, `/src/core/spatial`, `/src/services/offline`, `/src/components/ar`, and wire cleanly into the existing Expo Router `app/` screens and floating bottom navigation bar without touching `ios/` native files.
2. **Database & Seed Data (Dublin Prototype):** Write the PostgreSQL + PostGIS + Apache AGE migration SQL in `/supabase/migrations/` AND a local TypeScript seed graph (`/src/core/graph/dublinSeedGraph.ts`) containing curated high-contrast portrait/banner imagery URLs (with graceful dark gradient fallbacks) covering:
   - **Categories:** `Explore`, `Music`, `Literature`, `Film`, `History`
   - **Music Trails:** *Phil Lynott & Thin Lizzy* (Bruxelles / Grafton St), *Hozier* (Dublin Busking & Trinity sessions), *Lisa Hannigan* (Temple Bar / Whelan's)
   - **Literature Trails:** *Bram Stoker* (Trinity College / Dublin Castle), *Oscar Wilde* (Merrion Square / Sweny's), *James Joyce* (Sweny's Pharmacy / O'Connell Bridge)
   - Include cross-category `INFLUENCED_BY` / shared-location edges (e.g., intersecting at Bruxelles / Grafton Street / Trinity College), Hidden Gems, and mixed `draft` / `published` content blocks so I can test editing stories later.
3. **Core State, Graph & Simulator Engine:** Build `SpatialAnchorResolver`, `GraphQueryEngine`, and `TrailPlaybackController` emitting clean domain events, plus a floating **Indoor GPS & Story Simulator Drawer** (accessible via a subtle developer pill in the Active Trail / AR HUD with a Dublin route scrubber, `"Show Draft Stops"` toggle, and simulated audio/teleprompter timer) so I can test walking stops, proximity tiers, and Crossroads pivots from my desk.
4. **UI & AR Screens Implementation:** Build the complete 4-step Category $\rightarrow$ Person/Trail $\rightarrow$ Dossier (`START TRAIL` + `WATCH TRAILER` + `FAVOURITES`) $\rightarrow$ Active Walk & AR Lens flow, plus the **Saved/Favourites**, **Search**, and **Field Journal** tabs with the obsidian (`#0A0A0C`) & electric cyan (`#38E8E1`) editorial design system.
5. **Verification:** Ensure TypeScript compiles cleanly with zero missing native dependencies so pressing `r` in Metro immediately hot-reloads Traylz onto my connected iPhone 18 Pro.