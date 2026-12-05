import {
  Category,
  CrossroadsConnection,
  Event,
  GraphEdge,
  KnowledgeGraphData,
  Person,
  Place,
  ResolvedTrailStop,
  RightsInfo,
  Trail,
  Work,
} from './types';
import {
  CATEGORIES,
  EDGES as DUBLIN_EDGES,
  EVENTS as DUBLIN_EVENTS,
  PEOPLE as DUBLIN_PEOPLE,
  PLACES as DUBLIN_PLACES,
  TRAILS as DUBLIN_TRAILS,
  WORKS as DUBLIN_WORKS,
} from './cities/dublinSeedGraph';
import {
  DRESDEN_EDGES,
  DRESDEN_EVENTS,
  DRESDEN_PEOPLE,
  DRESDEN_PLACES,
  DRESDEN_TRAILS,
  DRESDEN_WORKS,
} from './cities/dresdenSeedGraph';
import {
  PRAGUE_EDGES,
  PRAGUE_EVENTS,
  PRAGUE_PEOPLE,
  PRAGUE_PLACES,
  PRAGUE_TRAILS,
  PRAGUE_WORKS,
} from './cities/pragueSeedGraph';

export type SupportedCity = 'Dublin' | 'Dresden' | 'Prague';

export const CITY_HUBS: Record<
  SupportedCity,
  { name: SupportedCity; lat: number; lng: number; country: string }
> = {
  Dublin: { name: 'Dublin', lat: 53.3422, lng: -6.2586, country: 'Ireland' },
  Dresden: { name: 'Dresden', lat: 51.0545, lng: 13.7352, country: 'Germany' },
  Prague: { name: 'Prague', lat: 50.0875, lng: 14.4214, country: 'Czechia' },
};

export const PLACES: Place[] = [
  ...DUBLIN_PLACES,
  ...DRESDEN_PLACES,
  ...PRAGUE_PLACES,
];

export const PEOPLE: Person[] = [
  ...DUBLIN_PEOPLE,
  ...DRESDEN_PEOPLE,
  ...PRAGUE_PEOPLE,
];

export const WORKS: Work[] = [
  ...DUBLIN_WORKS,
  ...DRESDEN_WORKS,
  ...PRAGUE_WORKS,
];

export const EVENTS: Event[] = [
  ...DUBLIN_EVENTS,
  ...DRESDEN_EVENTS,
  ...PRAGUE_EVENTS,
];

export const TRAILS: Trail[] = [
  ...DUBLIN_TRAILS,
  ...DRESDEN_TRAILS,
  ...PRAGUE_TRAILS,
];

export const EDGES: GraphEdge[] = [
  ...DUBLIN_EDGES,
  ...DRESDEN_EDGES,
  ...PRAGUE_EDGES,
];

export interface GraphQueryOptions {
  includePlaceholders?: boolean;
  city?: SupportedCity | 'All';
}

export interface CrossroadsQueryOptions extends GraphQueryOptions {
  limit?: number;
  nearbyRadiusMeters?: number;
}

export function isRightsPermitted(
  rights?: RightsInfo,
  includePlaceholders: boolean = true
): boolean {
  if (includePlaceholders || !rights) return true;
  if (rights.status === 'placeholder' || rights.is_publishable === false) {
    return false;
  }
  return true;
}

export function getTrailCity(trail: Trail): SupportedCity {
  const firstStop = trail.stops[0];
  if (!firstStop) return 'Dublin';
  const event = EVENTS.find((e) => e.id === firstStop.event_id);
  const place = event ? PLACES.find((p) => p.id === event.place_id) : undefined;
  if (place?.city === 'Dresden') return 'Dresden';
  if (place?.city === 'Prague') return 'Prague';
  return 'Dublin';
}

export function detectNearestCity(lat: number, lng: number): SupportedCity {
  let nearest: SupportedCity = 'Dublin';
  let minScore = Infinity;

  (Object.keys(CITY_HUBS) as SupportedCity[]).forEach((cityKey) => {
    const hub = CITY_HUBS[cityKey];
    const dLat = hub.lat - lat;
    const dLng = hub.lng - lng;
    const score = dLat * dLat + dLng * dLng;
    if (score < minScore) {
      minScore = score;
      nearest = cityKey;
    }
  });

  return nearest;
}

export function getCategories(
  options: GraphQueryOptions = { includePlaceholders: true }
): Category[] {
  const includePlaceholders = options.includePlaceholders ?? true;
  const sortedCategories = [...CATEGORIES].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  if (includePlaceholders) return sortedCategories;

  const publishableCategoryIds = new Set(
    TRAILS.filter((trail) => isRightsPermitted(trail.rights, false)).map(
      (trail) => trail.category_id
    )
  );

  return sortedCategories.filter((category) =>
    publishableCategoryIds.has(category.id)
  );
}

export function getTrailsByCategory(
  categoryIdOrSlug: string,
  options: GraphQueryOptions = { includePlaceholders: true }
): Trail[] {
  const includePlaceholders = options.includePlaceholders ?? true;
  const targetCity = options.city;

  const isExplore = categoryIdOrSlug.toLowerCase() === 'explore';
  const matchedCategory = CATEGORIES.find(
    (cat) =>
      cat.id === categoryIdOrSlug ||
      cat.slug.toLowerCase() === categoryIdOrSlug.toLowerCase()
  );
  const targetCategoryId = matchedCategory ? matchedCategory.id : categoryIdOrSlug;

  return TRAILS.filter((trail) => {
    if (!isExplore && trail.category_id !== targetCategoryId) return false;
    if (targetCity && targetCity !== 'All' && getTrailCity(trail) !== targetCity) {
      return false;
    }
    return isRightsPermitted(trail.rights, includePlaceholders);
  });
}

export function getTrailStops(
  trailId: string,
  options: GraphQueryOptions = { includePlaceholders: true }
): ResolvedTrailStop[] {
  const includePlaceholders = options.includePlaceholders ?? true;
  const trail = TRAILS.find((t) => t.id === trailId);
  if (!trail || !isRightsPermitted(trail.rights, includePlaceholders)) {
    return [];
  }

  const sortedStops = [...trail.stops].sort(
    (a, b) => a.sequence_order - b.sequence_order
  );
  const resolved: ResolvedTrailStop[] = [];

  for (const stopRef of sortedStops) {
    const rawEvent = EVENTS.find((e) => e.id === stopRef.event_id);
    if (!rawEvent || !isRightsPermitted(rawEvent.rights, includePlaceholders)) {
      continue;
    }
    const place = PLACES.find((p) => p.id === rawEvent.place_id);
    if (!place) continue;

    const filteredContentBlocks = includePlaceholders
      ? rawEvent.content_blocks
      : rawEvent.content_blocks.filter((block) =>
          isRightsPermitted(block.rights, false)
        );

    resolved.push({
      sequence_order: stopRef.sequence_order,
      event: { ...rawEvent, content_blocks: filteredContentBlocks },
      place,
      trail_id: trail.id,
    });
  }

  return resolved;
}

function resolveConnectionTarget(
  targetNodeId: string,
  edge: GraphEdge
): CrossroadsConnection {
  let targetEvent = EVENTS.find((e) => e.id === targetNodeId);
  let targetPlace = PLACES.find((p) => p.id === targetNodeId);
  let targetPerson = PEOPLE.find((p) => p.id === targetNodeId);

  if (targetEvent && !targetPlace) {
    targetPlace = PLACES.find((p) => p.id === targetEvent!.place_id);
  }
  if (targetPlace && !targetEvent) {
    targetEvent = EVENTS.find((e) => e.place_id === targetPlace!.id);
  }

  let targetTrail: Trail | undefined;
  if (targetEvent) {
    targetTrail = TRAILS.find((trail) =>
      trail.stops.some((stop) => stop.event_id === targetEvent!.id)
    );
  }

  if (!targetPerson && targetTrail?.featured_person_id) {
    targetPerson = PEOPLE.find((p) => p.id === targetTrail!.featured_person_id);
  }

  let targetCategory: Category | undefined;
  if (targetTrail) {
    targetCategory = CATEGORIES.find((c) => c.id === targetTrail!.category_id);
  } else if (targetPerson) {
    targetCategory = CATEGORIES.find((c) => c.id === targetPerson!.category_id);
  }

  return {
    edge_id: edge.id,
    relation: edge.relation,
    connection_weight: edge.connection_weight ?? 50,
    hook_line: edge.hook_line ?? 'Discover an intersecting story nearby.',
    from_node_id: edge.from_node_id,
    to_node_id: targetNodeId,
    target_trail: targetTrail,
    target_person: targetPerson,
    target_event: targetEvent,
    target_place: targetPlace,
    target_category: targetCategory,
    rights: edge.rights,
  };
}

export function getCrossroadsConnections(
  stopOrEventOrPlaceId: string,
  options: CrossroadsQueryOptions = { includePlaceholders: true }
): CrossroadsConnection[] {
  const includePlaceholders = options.includePlaceholders ?? true;
  const maxLimit = Math.min(Math.max(options.limit ?? 2, 1), 4);
  const nearbyRadiusMeters = options.nearbyRadiusMeters ?? 60;
  const relatedNodeIds = new Set<string>([stopOrEventOrPlaceId]);

  const sourceEvent = EVENTS.find((e) => e.id === stopOrEventOrPlaceId);
  if (sourceEvent) relatedNodeIds.add(sourceEvent.place_id);

  const sourcePlace = sourceEvent
    ? PLACES.find((p) => p.id === sourceEvent.place_id)
    : PLACES.find((p) => p.id === stopOrEventOrPlaceId);

  if (sourcePlace) {
    EVENTS.filter((e) => e.place_id === sourcePlace.id).forEach((e) =>
      relatedNodeIds.add(e.id)
    );
  }

  // Trails already containing the current event/place so we don't link back to ourselves
  const currentTrailIds = new Set<string>(
    TRAILS.filter((trail) =>
      trail.stops.some((stop) => relatedNodeIds.has(stop.event_id))
    ).map((t) => t.id)
  );

  // 1. Collect explicit curated edges from seed data
  const candidateEdges: { edge: GraphEdge; targetNodeId: string }[] = [];
  for (const edge of EDGES) {
    if (!isRightsPermitted(edge.rights, includePlaceholders)) continue;
    if (relatedNodeIds.has(edge.from_node_id)) {
      candidateEdges.push({ edge, targetNodeId: edge.to_node_id });
    } else if (
      relatedNodeIds.has(edge.to_node_id) &&
      (edge.relation === 'SHARED_LOCATION_WITH' ||
        edge.relation === 'INFLUENCED_BY')
    ) {
      candidateEdges.push({ edge, targetNodeId: edge.from_node_id });
    }
  }

  // 2. Auto-detect shared canonical landmarks & adjacent buildings (<= nearbyRadiusMeters)
  const sourceGps = sourcePlace?.spatial_anchors?.gps;
  if (sourcePlace && sourceGps) {
    for (const otherEvent of EVENTS) {
      if (relatedNodeIds.has(otherEvent.id)) continue;
      if (!isRightsPermitted(otherEvent.rights, includePlaceholders)) continue;

      const otherPlace = PLACES.find((p) => p.id === otherEvent.place_id);
      const otherGps = otherPlace?.spatial_anchors?.gps;
      if (!otherPlace || !otherGps) continue;

      const isSamePlace = otherPlace.id === sourcePlace.id;
      const distanceMeters = isSamePlace
        ? 0
        : haversineMeters(
            sourceGps.lat,
            sourceGps.lng,
            otherGps.lat,
            otherGps.lng
          );

      if (isSamePlace || distanceMeters <= nearbyRadiusMeters) {
        const roundedDist = Math.max(5, Math.round(distanceMeters));
        const autoEdge: GraphEdge = {
          id: `auto_spatial_${stopOrEventOrPlaceId}_${otherEvent.id}`,
          from_node_id: sourceEvent?.id || sourcePlace.id,
          from_node_type: sourceEvent ? 'event' : 'place',
          to_node_id: otherEvent.id,
          to_node_type: 'event',
          relation: 'SHARED_LOCATION_WITH',
          connection_weight: isSamePlace
            ? 85
            : Math.max(60, 82 - Math.round(distanceMeters / 3)),
          hook_line: isSamePlace
            ? otherEvent.hook_line ||
              `Right here at ${sourcePlace.name}, another story unfolded.`
            : `Just ${roundedDist}m away at ${otherPlace.name}: ${
                otherEvent.hook_line || otherEvent.title
              }`,
          rights: otherEvent.rights,
        };
        candidateEdges.push({ edge: autoEdge, targetNodeId: otherEvent.id });
      }
    }
  }

  // Sort highest weight first so curated edges win over auto-detected ones
  candidateEdges.sort(
    (a, b) => (b.edge.connection_weight ?? 50) - (a.edge.connection_weight ?? 50)
  );

  const resolvedConnections: CrossroadsConnection[] = [];
  const visitedTargetIds = new Set<string>();
  const visitedTrailIds = new Set<string>();

  for (const { edge, targetNodeId } of candidateEdges) {
    if (visitedTargetIds.has(targetNodeId)) continue;

    const resolved = resolveConnectionTarget(targetNodeId, edge);
    if (resolved.target_trail) {
      if (currentTrailIds.has(resolved.target_trail.id)) continue;
      if (visitedTrailIds.has(resolved.target_trail.id)) continue;
      visitedTrailIds.add(resolved.target_trail.id);
    }

    visitedTargetIds.add(targetNodeId);
    resolvedConnections.push(resolved);
  }

  return resolvedConnections.slice(0, maxLimit);
}

export function getTrailById(
  trailId: string,
  options: GraphQueryOptions = { includePlaceholders: true }
): Trail | undefined {
  const trail = TRAILS.find((t) => t.id === trailId);
  if (!trail) return undefined;
  if (!isRightsPermitted(trail.rights, options.includePlaceholders ?? true)) {
    return undefined;
  }
  return trail;
}

export function getPlaceById(placeId: string): Place | undefined {
  return PLACES.find((p) => p.id === placeId);
}

export function getPersonById(
  personId: string,
  options: GraphQueryOptions = { includePlaceholders: true }
): Person | undefined {
  const person = PEOPLE.find((p) => p.id === personId);
  if (!person) return undefined;
  if (!isRightsPermitted(person.rights, options.includePlaceholders ?? true)) {
    return undefined;
  }
  return person;
}

export function getEventById(
  eventId: string,
  options: GraphQueryOptions = { includePlaceholders: true }
): Event | undefined {
  const event = EVENTS.find((e) => e.id === eventId);
  if (!event) return undefined;
  if (!isRightsPermitted(event.rights, options.includePlaceholders ?? true)) {
    return undefined;
  }
  return event;
}

export function getWorkById(
  workId: string,
  options: GraphQueryOptions = { includePlaceholders: true }
): Work | undefined {
  const work = WORKS.find((w) => w.id === workId);
  if (!work) return undefined;
  if (!isRightsPermitted(work.rights, options.includePlaceholders ?? true)) {
    return undefined;
  }
  return work;
}

export function getSeedGraph(): KnowledgeGraphData {
  return {
    categories: CATEGORIES,
    places: PLACES,
    people: PEOPLE,
    works: WORKS,
    events: EVENTS,
    trails: TRAILS,
    edges: EDGES,
  };
}

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}