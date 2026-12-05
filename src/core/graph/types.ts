/**
 * Traylz Headless Knowledge Graph Type Definitions
 *
 * Implements core graph entities, editorial statuses, wayfinder aesthetics,
 * multi-modal content blocks, and lightweight IP/rights governance.
 */

// ---------------------------------------------------------------------------
// 1. Rights & IP Management
// ---------------------------------------------------------------------------

export type RightsStatus = 'public_domain' | 'placeholder' | 'cleared' | 'restricted';

/** Remote URI string or local React Native require(...) asset module ID */
export type MediaSource = string | number;

export interface RightsInfo {
  status: RightsStatus;
  rights_holder?: string;
  attribution_text?: string;
  is_publishable?: boolean;
}

// ---------------------------------------------------------------------------
// 2. Editorial & Content Presentation Types
// ---------------------------------------------------------------------------

export type ContentStatus = 'draft' | 'outline' | 'published';

export type WayfinderTheme = 'fairy_dust' | 'folklore_wisp' | 'sleek_beacon';

export interface NarrationTracks {
  default: string | null;
  historian?: string | null;
  local_storyteller?: string | null;
  [narratorId: string]: string | null | undefined;
}

// ---------------------------------------------------------------------------
// 3. Modular Content Blocks
// ---------------------------------------------------------------------------

export type ContentBlockType =
  | 'story_card'
  | 'audio_narration'
  | 'archival_overlay'
  | '3d_artifact'
  | 'draft_placeholder';

export interface BaseContentBlock {
  id: string;
  type: ContentBlockType;
  title?: string;
  rights?: RightsInfo;
}

export interface StoryCardContentBlock extends BaseContentBlock {
  type: 'story_card';
  headline?: string;
  body_text: string;
  image_url?: MediaSource;
}

export interface AudioNarrationContentBlock extends BaseContentBlock {
  type: 'audio_narration';
  audio_url: string | null;
  duration_sec?: number;
  transcript?: string;
  narrator_name?: string;
}

export interface ArchivalOverlayContentBlock extends BaseContentBlock {
  type: 'archival_overlay';
  archival_image_url: MediaSource;
  era_label?: string;
  comparison_year?: number;
  caption?: string;
}

export interface Artifact3DContentBlock extends BaseContentBlock {
  type: '3d_artifact';
  glb_url: string | null;
  scale?: number;
  description?: string;
  fallback_image_url?: MediaSource;
}

export interface DraftPlaceholderContentBlock extends BaseContentBlock {
  type: 'draft_placeholder';
  notes?: string;
  intended_format?: string;
  placeholder_label?: string;
}

export type ContentBlock =
  | StoryCardContentBlock
  | AudioNarrationContentBlock
  | ArchivalOverlayContentBlock
  | Artifact3DContentBlock
  | DraftPlaceholderContentBlock;

// ---------------------------------------------------------------------------
// 4. Spatial Anchoring
// ---------------------------------------------------------------------------

export interface GpsCoordinates {
  lat: number;
  lng: number;
  alt?: number;
  geofence_radius_m?: number;
}

export interface SpatialAnchors {
  gps: GpsCoordinates;
  vps?: {
    arcore_vps_id?: string;
    reactvision_vps_id?: string;
  };
  fallback_image_target?: MediaSource;
}

export interface HistoricalAlias {
  alias: string;
  start_year?: number;
  end_year?: number;
}

// ---------------------------------------------------------------------------
// 5. Core Entities (Category, Place, Person, Work, Event, Trail)
// ---------------------------------------------------------------------------

export interface Category {
  id: string;
  slug: string; // e.g. 'explore' | 'music' | 'literature' | 'film' | 'history'
  title: string;
  banner_image_url: MediaSource;
  sort_order: number;
  description?: string;
}

export interface Place {
  id: string;
  name: string;
  city: string;
  address?: string;
  extant_status?: 'standing' | 'demolished' | 'plaque_only';
  historical_aliases?: HistoricalAlias[];
  access_hours?: string;
  lighting_sensitivity?: string;
  spatial_anchors: SpatialAnchors;
  hero_image_url?: MediaSource;
}

export interface Person {
  id: string;
  name: string;
  category_id: string;
  disciplines: string[];
  portrait_image_url: MediaSource;
  bio_summary: string;
  trailer_video_url?: string | null;
  external_ids?: {
    wikidata?: string;
    musicbrainz?: string;
    [key: string]: string | undefined;
  };
  rights?: RightsInfo;
}

export interface Work {
  id: string;
  title: string;
  release_year?: number;
  medium?: string;
  media_links?: string[];
  rights?: RightsInfo;
}

export interface FuzzyDate {
  start?: string;
  end?: string;
  precision?: 'day' | 'month' | 'year' | 'decade' | 'era';
  display?: string;
}

export type VeracityTier = 'verified_historical' | 'oral_history' | 'urban_legend';

export interface ArAssets {
  tier_2d_overlay?: MediaSource | null;
  tier_3d_glb?: string | null;
  rights_metadata?: RightsInfo;
}

export interface Event {
  id: string;
  title: string;
  place_id: string;
  fuzzy_date?: FuzzyDate;
  veracity_tier?: VeracityTier;
  is_hidden_gem?: boolean;
  content_status: ContentStatus;
  hook_line?: string;
  script_outline?: string;
  script_text?: string;
  narration_tracks: NarrationTracks;
  content_blocks: ContentBlock[];
  ar_assets?: ArAssets;
  rights?: RightsInfo;
  hero_image?: MediaSource;
  walking_hook?: string;
  story_body?: string;
  quote?: string;
}

export interface TrailStopRef {
  event_id: string;
  sequence_order: number;
  estimated_stop_duration_min?: number;
}

export interface NarratorProfile {
  id: string;
  name: string;
  avatar_url?: MediaSource;
  role?: string;
}

export interface Trail {
  id: string;
  title: string;
  category_id: string;
  featured_person_id?: string;
  theme?: string;
  hero_image_url: MediaSource;
  estimated_duration_min: number;
  distance_km: number;
  content_status?: ContentStatus;
  wayfinder_theme: WayfinderTheme;
  narrator_profiles?: NarratorProfile[];
  stops: TrailStopRef[];
  rights?: RightsInfo;
}

// ---------------------------------------------------------------------------
// 6. Graph Relationships & Crossroads
// ---------------------------------------------------------------------------

export type EdgeRelation =
  | 'INFLUENCED_BY'
  | 'PERFORMED_AT'
  | 'WROTE'
  | 'OCCURRED_AT'
  | 'FEATURES_STOP'
  | 'SHARED_LOCATION_WITH'
  | string;

export interface GraphEdge {
  id: string;
  from_node_id: string;
  from_node_type: 'category' | 'place' | 'person' | 'work' | 'event' | 'trail';
  to_node_id: string;
  to_node_type: 'category' | 'place' | 'person' | 'work' | 'event' | 'trail';
  relation: EdgeRelation;
  connection_weight?: number; // 0-100 score for sorting
  hook_line?: string; // concise ~12-word teaser
  sequence_order?: number;
  rights?: RightsInfo;
}

export interface ResolvedTrailStop {
  sequence_order: number;
  event: Event;
  place: Place;
  trail_id: string;
}

export interface CrossroadsConnection {
  edge_id: string;
  relation: EdgeRelation;
  connection_weight: number;
  hook_line: string;
  from_node_id: string;
  to_node_id: string;
  target_trail?: Trail;
  target_person?: Person;
  target_event?: Event;
  target_place?: Place;
  target_category?: Category;
  rights?: RightsInfo;
}

export interface KnowledgeGraphData {
  categories: Category[];
  places: Place[];
  people: Person[];
  works: Work[];
  events: Event[];
  trails: Trail[];
  edges: GraphEdge[];
}

export function resolveImageSource(
  src?: MediaSource | null,
  fallback?: string
): { uri: string } | number | undefined {
  if (!src) return fallback ? { uri: fallback } : undefined;
  return typeof src === 'string' ? { uri: src } : src;
}