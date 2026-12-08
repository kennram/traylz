import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HISTORY_CURIOSITIES,
  TrailCuriosity,
} from '../data/dublin/history';
import { TEMPLE_BAR_CURIOSITIES } from '../data/dublin/templeBar';

export interface TrailMapStop {
  event: any;
  place: any;
  sequenceOrder?: number;
}

interface TrailRouteMapProps {
  trailId?: string;
  stops: TrailMapStop[];
  currentStopIndex: number;
  userLocation?: { lat: number; lng: number } | null;
  proximity: 'far' | 'approaching' | 'arrived';
  isLiveGpsActive?: boolean;
  onEnableLiveGps?: () => void;
  onEnterAR: () => void;
  onSwitchToStory: (stopIndex?: number) => void;
}

interface LatLng {
  latitude: number;
  longitude: number;
}

interface RouteLegData {
  coordinates: LatLng[];
  distanceMeters: number;
  durationSeconds: number;
  nextInstruction: string;
  directionGlyph: string;
  nextStepDistanceMeters: number;
}

const OBSIDIAN_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0d111a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a96ad' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#07090e' }] },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#102420' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#222b3d' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#2e3b52' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#071224' }],
  },
];

const ROUTE_CACHE: Record<string, RouteLegData> = {};

function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

function getDirectionGlyph(step: any): string {
  const type = (step?.maneuver?.type || '').toLowerCase();
  const modifier = (step?.maneuver?.modifier || '').toLowerCase();

  if (type === 'arrive') return '✦';
  if (modifier.includes('uturn')) return '↶';
  if (modifier.includes('sharp left') || modifier === 'left') return '↰';
  if (modifier.includes('slight left')) return '↖';
  if (modifier.includes('sharp right') || modifier === 'right') return '↱';
  if (modifier.includes('slight right')) return '↗';
  return '↑';
}

function formatGentlePathCue(step: any): string {
  if (!step) return 'Follow the parkland path';
  const type = step.maneuver?.type || '';
  const modifier = step.maneuver?.modifier || '';
  const pathName = step.name ? `along ${step.name}` : 'along the park path';

  if (type === 'arrive') return 'Landmark just ahead';
  if (type === 'turn') return `Bear ${modifier} ${pathName}`;
  if (type === 'depart') return `Stroll ${modifier || 'ahead'} ${pathName}`;
  if (modifier && modifier !== 'straight') {
    return `Keep ${modifier} ${pathName}`;
  }
  return step.name ? `Follow ${step.name}` : 'Continue along the park path';
}

async function queryFootRouter(
  baseUrl: string,
  points: LatLng[]
): Promise<RouteLegData | null> {
  const coordsStr = points
    .map((p) => `${p.longitude},${p.latitude}`)
    .join(';');
  const url = `${baseUrl}/${coordsStr}?overview=full&geometries=geojson&steps=true`;

  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  const route = json?.routes?.[0];
  const coords: [number, number][] | undefined = route?.geometry?.coordinates;

  if (!coords || coords.length === 0) return null;

  const steps = route?.legs?.[0]?.steps || [];
  const activeStep = steps.length > 1 ? steps[1] : steps[0];

  return {
    coordinates: coords.map(([lng, lat]) => ({
      latitude: lat,
      longitude: lng,
    })),
    distanceMeters: Math.round(route.distance ?? 0),
    durationSeconds: Math.round(route.duration ?? 0),
    nextInstruction: formatGentlePathCue(activeStep),
    directionGlyph: getDirectionGlyph(activeStep),
    nextStepDistanceMeters: Math.round(activeStep?.distance ?? 0),
  };
}

async function fetchWalkingLeg(
  from: LatLng,
  to: LatLng,
  viaWaypoints?: { lat: number; lng: number }[]
): Promise<RouteLegData> {
  const allPoints: LatLng[] = [
    from,
    ...(viaWaypoints || []).map((wp) => ({
      latitude: wp.lat,
      longitude: wp.lng,
    })),
    to,
  ];

  const key = allPoints
    .map((p) => `${p.latitude.toFixed(5)},${p.longitude.toFixed(5)}`)
    .join('->');

  if (ROUTE_CACHE[key]) {
    return ROUTE_CACHE[key];
  }

  try {
    const osmFoot = await queryFootRouter(
      'https://routing.openstreetmap.de/routed-foot/route/v1/foot',
      allPoints
    );
    if (osmFoot) {
      ROUTE_CACHE[key] = osmFoot;
      return osmFoot;
    }

    const osrmFallback = await queryFootRouter(
      'https://router.project-osrm.org/route/v1/foot',
      allPoints
    );
    if (osrmFallback) {
      ROUTE_CACHE[key] = osrmFallback;
      return osrmFallback;
    }

    throw new Error('No footpath route returned');
  } catch {
    let totalDist = 0;
    for (let i = 0; i < allPoints.length - 1; i++) {
      totalDist += haversineMeters(allPoints[i], allPoints[i + 1]);
    }
    return {
      coordinates: allPoints,
      distanceMeters: totalDist,
      durationSeconds: Math.round(totalDist / 1.25),
      nextInstruction: 'Follow the parkland path',
      directionGlyph: '↑',
      nextStepDistanceMeters: totalDist,
    };
  }
}

export default function TrailRouteMap({
  trailId,
  stops,
  currentStopIndex,
  userLocation,
  proximity,
  isLiveGpsActive = false,
  onEnableLiveGps,
  onEnterAR,
  onSwitchToStory,
}: TrailRouteMapProps) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);
  const [selectedStopIndex, setSelectedStopIndex] = useState(currentStopIndex);
  const [selectedCuriosity, setSelectedCuriosity] =
    useState<TrailCuriosity | null>(null);
  const [nearbyCuriosity, setNearbyCuriosity] =
    useState<TrailCuriosity | null>(null);
  const [discoveredCuriosityIds, setDiscoveredCuriosityIds] = useState<
    string[]
  >([]);
  const [legDataList, setLegDataList] = useState<RouteLegData[]>([]);
  const [userToStopLeg, setUserToStopLeg] = useState<RouteLegData | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [followUser, setFollowUser] = useState(false);
  const [isHighContrastDay, setIsHighContrastDay] = useState(false);

  const isArrived = proximity === 'arrived';
  const isApproaching = proximity === 'approaching';

  const trailCuriosities = useMemo(
    () =>
      [...HISTORY_CURIOSITIES, ...TEMPLE_BAR_CURIOSITIES].filter(
        (c) => !trailId || c.trail_id === trailId
      ),
    [trailId]
  );

  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const duration = isArrived ? 1300 : 2000;
    pulseAnim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [isArrived, pulseAnim]);

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.75],
  });

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.75, 0.25, 0],
  });

  useEffect(() => {
    setSelectedStopIndex(currentStopIndex);
    setSelectedCuriosity(null);
  }, [currentStopIndex]);

  useEffect(() => {
    if (isArrived) {
      setFollowUser(false);
    }
  }, [isArrived]);

  // Ambient proximity check for passing monuments & curiosities on this trail
  useEffect(() => {
    if (!userLocation) {
      setNearbyCuriosity(null);
      return;
    }
    let activeNearby: TrailCuriosity | null = null;
    for (const curiosity of trailCuriosities) {
      const dist = haversineMeters(
        { latitude: userLocation.lat, longitude: userLocation.lng },
        { latitude: curiosity.lat, longitude: curiosity.lng }
      );
      if (dist <= curiosity.radius_m) {
        activeNearby = curiosity;
        if (!discoveredCuriosityIds.includes(curiosity.id)) {
          setDiscoveredCuriosityIds((prev) => [...prev, curiosity.id]);
          setSelectedCuriosity(curiosity);
        }
        break;
      }
    }
    setNearbyCuriosity(activeNearby);
  }, [userLocation, discoveredCuriosityIds, trailCuriosities]);

  const validStops = useMemo(
    () =>
      stops
        .map((s, idx) => ({
          ...s,
          originalIndex: idx,
          gps: s.place?.spatial_anchors?.gps,
        }))
        .filter(
          (s) =>
            typeof s.gps?.lat === 'number' && typeof s.gps?.lng === 'number'
        ),
    [stops]
  );

  const stopCoordinates = useMemo<LatLng[]>(
    () =>
      validStops.map((s) => ({
        latitude: s.gps.lat,
        longitude: s.gps.lng,
      })),
    [validStops]
  );

  useEffect(() => {
    let cancelled = false;
    if (stopCoordinates.length < 2) {
      setLegDataList([]);
      return;
    }

    setIsRouting(true);
    Promise.all(
      stopCoordinates.slice(0, -1).map((from, idx) => {
        const nextStop = validStops[idx + 1];
        const viaWaypoints = nextStop?.event?.route_waypoints;
        return fetchWalkingLeg(from, stopCoordinates[idx + 1], viaWaypoints);
      })
    )
      .then((legs) => {
        if (!cancelled) setLegDataList(legs);
      })
      .finally(() => {
        if (!cancelled) setIsRouting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [stopCoordinates, validStops]);

  const activeStop = validStops[currentStopIndex] || validStops[0];
  const focusedStop = validStops[selectedStopIndex] || activeStop;
  const isViewingActiveStop = selectedStopIndex === currentStopIndex;

  useEffect(() => {
    let cancelled = false;
    if (!userLocation || !activeStop?.gps || isArrived) {
      setUserToStopLeg(null);
      return;
    }

    fetchWalkingLeg(
      { latitude: userLocation.lat, longitude: userLocation.lng },
      { latitude: activeStop.gps.lat, longitude: activeStop.gps.lng }
    ).then((leg) => {
      if (!cancelled) setUserToStopLeg(leg);
    });

    return () => {
      cancelled = true;
    };
  }, [userLocation, activeStop, isArrived]);

  useEffect(() => {
    if (followUser && userLocation && mapRef.current) {
      mapRef.current.animateCamera(
        {
          center: {
            latitude: userLocation.lat - 0.0005,
            longitude: userLocation.lng,
          },
          pitch: 35,
          zoom: 17.5,
        },
        { duration: 500 }
      );
    }
  }, [followUser, userLocation]);

  useEffect(() => {
    if (!followUser && focusedStop?.gps && mapRef.current && !selectedCuriosity) {
      const delta = isArrived && isViewingActiveStop ? 0.0035 : 0.009;
      const latOffset = isArrived && isViewingActiveStop ? 0.0006 : 0.0014;
      mapRef.current.animateToRegion(
        {
          latitude: focusedStop.gps.lat - latOffset,
          longitude: focusedStop.gps.lng,
          latitudeDelta: delta,
          longitudeDelta: delta,
        },
        550
      );
    }
  }, [focusedStop, followUser, isArrived, isViewingActiveStop, selectedCuriosity]);

  const completedStreetCoords = useMemo(() => {
    if (legDataList.length === 0) {
      return stopCoordinates.slice(
        0,
        Math.min(currentStopIndex + 1, stopCoordinates.length)
      );
    }
    return legDataList.slice(0, currentStopIndex).flatMap((l) => l.coordinates);
  }, [legDataList, stopCoordinates, currentStopIndex]);

  const remainingStreetCoords = useMemo(() => {
    if (legDataList.length === 0) {
      return stopCoordinates.slice(Math.max(0, currentStopIndex));
    }
    return legDataList.slice(currentStopIndex).flatMap((l) => l.coordinates);
  }, [legDataList, stopCoordinates, currentStopIndex]);

  const initialRegion = useMemo(() => {
    if (focusedStop?.gps) {
      return {
        latitude: focusedStop.gps.lat - 0.0014,
        longitude: focusedStop.gps.lng,
        latitudeDelta: 0.009,
        longitudeDelta: 0.009,
      };
    }
    return {
      latitude: 53.3705,
      longitude: -6.1755,
      latitudeDelta: 0.012,
      longitudeDelta: 0.012,
    };
  }, [focusedStop]);

  const handleToggleFollow = () => {
    if (!followUser) {
      if (onEnableLiveGps && !isLiveGpsActive) {
        onEnableLiveGps();
      }
      setFollowUser(true);
    } else {
      setFollowUser(false);
    }
  };

  const handleFitAllStops = () => {
    setFollowUser(false);
    setSelectedCuriosity(null);
    if (stopCoordinates.length > 0 && mapRef.current) {
      mapRef.current.fitToCoordinates(stopCoordinates, {
        edgePadding: {
          top: insets.top + 115,
          right: 48,
          bottom: Math.max(insets.bottom, 12) + 245,
          left: 48,
        },
        animated: true,
      });
    }
  };

  const currentLeg =
    userToStopLeg ||
    (currentStopIndex > 0 ? legDataList[currentStopIndex - 1] : legDataList[0]);

  const etaMinutes = currentLeg?.durationSeconds
    ? Math.max(1, Math.round(currentLeg.durationSeconds / 60))
    : null;

  const geofenceRadius = activeStop?.gps?.geofence_radius_m || 25;

  const topOverlayTop = insets.top + 54;
  const bottomCardBottom = Math.max(insets.bottom, 12) + 86;

  // Context-aware top card text (adapts automatically as user walks & arrives)
  const topCardState = useMemo(() => {
    if (isArrived) {
      return {
        mode: 'arrived' as const,
        glyph: '✦',
        badge: `ON SITE • CHAPTER ${currentStopIndex + 1} UNLOCKED`,
        headline:
          activeStop?.event?.hook_line ||
          `You have arrived at ${activeStop?.place?.name}.`,
        subline: 'Read the full chronicle or open AR Lens below',
      };
    }

    if (nearbyCuriosity) {
      return {
        mode: 'curiosity' as const,
        glyph: '✦',
        badge: `PASSING BY • ${nearbyCuriosity.era.toUpperCase()}`,
        headline: `${nearbyCuriosity.title}: ${nearbyCuriosity.subtitle}`,
        subline: 'Field curiosity spotted along your path',
      };
    }

    if (isApproaching) {
      return {
        mode: 'approaching' as const,
        glyph: '◉',
        badge: `JUST AHEAD • CHAPTER ${currentStopIndex + 1}`,
        headline:
          activeStop?.event?.script_outline ||
          activeStop?.event?.hook_line ||
          `Look ahead for ${activeStop?.place?.name}.`,
        subline: 'Eyes up — landmark is within 80 metres',
      };
    }

    return {
      mode: 'enroute' as const,
      glyph: currentLeg?.directionGlyph || '↑',
      badge: `CHAPTER ${selectedStopIndex + 1} FIELD CLUE`,
      headline:
        focusedStop?.event?.walking_hook ||
        focusedStop?.event?.hook_line ||
        'Follow the trail route ahead.',
      subline:
        currentLeg && currentLeg.distanceMeters > 0
          ? `${currentLeg.nextInstruction} • ~${etaMinutes} min stroll`
          : `Chapter ${selectedStopIndex + 1} of ${validStops.length}`,
    };
  }, [
    isArrived,
    isApproaching,
    nearbyCuriosity,
    currentStopIndex,
    selectedStopIndex,
    activeStop,
    focusedStop,
    currentLeg,
    etaMinutes,
    validStops.length,
  ]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        mapType="standard"
        userInterfaceStyle={isHighContrastDay ? 'light' : 'dark'}
        customMapStyle={isHighContrastDay ? undefined : OBSIDIAN_MAP_STYLE}
        showsUserLocation={false}
        showsBuildings={true}
        showsCompass={false}
      >
        {/* Active Landmark Geofence Zone Ring */}
        {activeStop?.gps && (
          <Circle
            center={{
              latitude: activeStop.gps.lat,
              longitude: activeStop.gps.lng,
            }}
            radius={geofenceRadius}
            fillColor={
              isArrived
                ? 'rgba(56, 232, 225, 0.24)'
                : 'rgba(56, 232, 225, 0.09)'
            }
            strokeColor={
              isArrived
                ? 'rgba(56, 232, 225, 0.9)'
                : 'rgba(56, 232, 225, 0.42)'
            }
            strokeWidth={isArrived ? 2 : 1.25}
          />
        )}

        {/* Completed Trail Path (Emerald) */}
        {completedStreetCoords.length > 1 && (
          <Polyline
            coordinates={completedStreetCoords}
            strokeColor="#10B981"
            strokeWidth={4}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {/* Upcoming Trail Path (Electric Cyan) */}
        {remainingStreetCoords.length > 1 && (
          <Polyline
            coordinates={remainingStreetCoords}
            strokeColor="#0EA5E9"
            strokeWidth={4}
            lineDashPattern={[7, 5]}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {/* Live User GPS -> Active Landmark Path (Only when Compass tracking is active) */}
        {!isArrived &&
          followUser &&
          userToStopLeg &&
          userToStopLeg.coordinates.length > 1 && (
            <Polyline
              coordinates={userToStopLeg.coordinates}
              strokeColor="#F59E0B"
              strokeWidth={4}
              lineCap="round"
              lineJoin="round"
            />
          )}

        {/* Custom Pulsing Cyan User GPS Marker */}
        {userLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.lat,
              longitude: userLocation.lng,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.userMarkerWrapper}>
              <Animated.View
                style={[
                  styles.userPulseRing,
                  {
                    transform: [{ scale: pulseScale }],
                    opacity: pulseOpacity,
                  },
                ]}
              />
              <View style={styles.userCore} />
            </View>
          </Marker>
        )}

        {/* Passing Monuments & Curiosities (Ambient ✦ Pins for this trail) */}
        {trailCuriosities.map((curiosity) => {
          const isSelected = selectedCuriosity?.id === curiosity.id;
          const isDiscovered = discoveredCuriosityIds.includes(curiosity.id);
          return (
            <Marker
              key={curiosity.id}
              coordinate={{
                latitude: curiosity.lat,
                longitude: curiosity.lng,
              }}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={() => {
                setFollowUser(false);
                setSelectedCuriosity(curiosity);
                mapRef.current?.animateToRegion(
                  {
                    latitude: curiosity.lat - 0.001,
                    longitude: curiosity.lng,
                    latitudeDelta: 0.006,
                    longitudeDelta: 0.006,
                  },
                  450
                );
              }}
            >
              <View
                style={[
                  styles.curiosityPin,
                  isDiscovered && styles.curiosityPinDiscovered,
                  isSelected && styles.curiosityPinSelected,
                ]}
              >
                <Text
                  style={[
                    styles.curiosityGlyph,
                    (isDiscovered || isSelected) && styles.curiosityGlyphDark,
                  ]}
                >
                  ✦
                </Text>
              </View>
            </Marker>
          );
        })}

        {/* Main Chapter Waypoint Pins */}
        {validStops.map((stop) => {
          const idx = stop.originalIndex;
          const isCurrent = idx === currentStopIndex;
          const isSelected = !selectedCuriosity && idx === selectedStopIndex;
          const isVisited = idx < currentStopIndex;
          const isGem = Boolean(stop.event?.is_hidden_gem);

          return (
            <Marker
              key={stop.event?.id || `stop-${idx}`}
              coordinate={{
                latitude: stop.gps.lat,
                longitude: stop.gps.lng,
              }}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={() => {
                setFollowUser(false);
                setSelectedCuriosity(null);
                setSelectedStopIndex(idx);
              }}
            >
              <View style={styles.pinWrapper}>
                {isCurrent && (
                  <Animated.View
                    style={[
                      styles.pinPulseRing,
                      isArrived && styles.pinPulseRingArrived,
                      {
                        transform: [{ scale: pulseScale }],
                        opacity: pulseOpacity,
                      },
                    ]}
                  />
                )}
                <View
                  style={[
                    styles.pinBubble,
                    isVisited && styles.pinVisited,
                    isGem && !isCurrent && styles.pinGem,
                    (isCurrent || isSelected) && styles.pinCurrent,
                  ]}
                >
                  <Text
                    style={[
                      styles.pinText,
                      (isCurrent || isSelected || isVisited || isGem) &&
                        styles.pinTextDark,
                    ]}
                  >
                    {isVisited ? '✓' : idx + 1}
                  </Text>
                </View>
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Read-Only Context-Aware Field HUD (Never Truncated, Non-Clickable) */}
      <View
        style={[styles.topOverlayStack, { top: topOverlayTop }]}
        pointerEvents="box-none"
      >
        <View
          style={[
            styles.whisperBanner,
            topCardState.mode === 'arrived' && styles.whisperBannerArrived,
            topCardState.mode === 'curiosity' && styles.whisperBannerCuriosity,
            topCardState.mode === 'approaching' &&
              styles.whisperBannerApproaching,
          ]}
        >
          <View
            style={[
              styles.whisperGlyphBox,
              topCardState.mode === 'arrived' && styles.whisperGlyphBoxArrived,
              topCardState.mode === 'curiosity' &&
                styles.whisperGlyphBoxCuriosity,
            ]}
          >
            <Text
              style={[
                styles.whisperGlyph,
                topCardState.mode === 'arrived' && styles.whisperGlyphDark,
                topCardState.mode === 'curiosity' &&
                  styles.whisperGlyphCuriosity,
              ]}
            >
              {topCardState.glyph}
            </Text>
          </View>

          <View style={styles.turnTextCol}>
            <Text
              style={[
                styles.whisperBadge,
                topCardState.mode === 'arrived' && styles.whisperBadgeDark,
                topCardState.mode === 'curiosity' &&
                  styles.whisperBadgeCuriosity,
              ]}
            >
              {topCardState.badge}
            </Text>

            <Text
              style={[
                styles.whisperClue,
                topCardState.mode === 'arrived' && styles.whisperClueDark,
              ]}
            >
              {topCardState.headline}
            </Text>

            <Text
              style={[
                styles.whisperMeta,
                topCardState.mode === 'arrived' && styles.whisperMetaDark,
                topCardState.mode === 'curiosity' &&
                  styles.whisperMetaCuriosity,
              ]}
            >
              {topCardState.subline}
            </Text>
          </View>

          {isRouting && topCardState.mode === 'enroute' && (
            <ActivityIndicator size="small" color="#38E8E1" />
          )}
        </View>

        {/* Compact Discovery Controls */}
        <View style={styles.mapActionRow}>
          <Pressable
            onPress={() => setIsHighContrastDay((v) => !v)}
            style={[
              styles.controlPill,
              isHighContrastDay && styles.controlPillActive,
            ]}
          >
            <Text
              style={[
                styles.controlPillText,
                isHighContrastDay && styles.controlPillTextActive,
              ]}
            >
              {isHighContrastDay ? '☀ DAY' : '◐ NIGHT'}
            </Text>
          </Pressable>

          {!isArrived && (
            <Pressable
              onPress={handleToggleFollow}
              style={[
                styles.controlPill,
                followUser && styles.controlPillActive,
              ]}
            >
              <Text
                style={[
                  styles.controlPillText,
                  followUser && styles.controlPillTextActive,
                ]}
              >
                {followUser ? '◉ COMPASS ON' : '◎ COMPASS'}
              </Text>
            </Pressable>
          )}

          <Pressable onPress={handleFitAllStops} style={styles.controlPill}>
            <Text style={styles.controlPillText}>
              ⌖ OVERVIEW ({validStops.length})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bottom Story Dossier Card (Curiosity Micro-Card OR Chapter Card) */}
      {selectedCuriosity ? (
        <View
          style={[
            styles.bottomCard,
            styles.bottomCardCuriosity,
            { bottom: bottomCardBottom },
          ]}
        >
          <View style={styles.cardTopRow}>
            <Text style={styles.curiosityBadge}>
              ✦ PASSING MONUMENT • {selectedCuriosity.era.toUpperCase()}
            </Text>
            <Pressable onPress={() => setSelectedCuriosity(null)}>
              <Text style={styles.storyLink}>CLOSE ✕</Text>
            </Pressable>
          </View>

          <Text style={styles.placeTitle} numberOfLines={1}>
            {selectedCuriosity.title.toUpperCase()}
          </Text>
          <Text style={styles.curiositySubtitle}>
            {selectedCuriosity.subtitle}
          </Text>
          <Text style={styles.curiosityBody}>
            {selectedCuriosity.story_note}
          </Text>

          <View style={styles.ctaRow}>
            <Pressable
              onPress={() => setSelectedCuriosity(null)}
              style={[styles.ctaButton, styles.ctaButtonSecondary]}
            >
              <Text style={[styles.ctaText, styles.ctaTextSecondary]}>
                ← CHAPTER {selectedStopIndex + 1}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onSwitchToStory(selectedStopIndex)}
              style={styles.ctaButton}
            >
              <Text style={styles.ctaText}>📖 OPEN STORY</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        focusedStop && (
          <View
            style={[
              styles.bottomCard,
              isArrived && isViewingActiveStop && styles.bottomCardArrived,
              { bottom: bottomCardBottom },
            ]}
          >
            <View style={styles.cardTopRow}>
              <Text style={styles.stopCounter}>
                {isArrived && isViewingActiveStop
                  ? `✦ ON SITE • CHAPTER ${selectedStopIndex + 1} OF ${validStops.length}`
                  : `CHAPTER ${selectedStopIndex + 1} OF ${validStops.length}${
                      focusedStop.event?.is_hidden_gem ? '  •  ★ HIDDEN GEM' : ''
                    }`}
              </Text>
              {trailCuriosities.length > 0 && (
                <Text style={styles.curiosityHint}>
                  {trailCuriosities.length} ✦ ALONG PATH
                </Text>
              )}
            </View>

            <Text style={styles.placeTitle} numberOfLines={1}>
              {focusedStop.place?.name?.toUpperCase()}
            </Text>
            <Text style={styles.eventSubtitle} numberOfLines={1}>
              {focusedStop.event?.title}
            </Text>

            <View style={styles.ctaRow}>
              <Pressable
                onPress={() => onSwitchToStory(selectedStopIndex)}
                style={styles.ctaButton}
              >
                <Text style={styles.ctaText}>📖 OPEN STORY</Text>
              </Pressable>

              <Pressable
                onPress={onEnterAR}
                style={[styles.ctaButton, styles.ctaButtonSecondary]}
              >
                <Text style={[styles.ctaText, styles.ctaTextSecondary]}>
                  ❖ AR LENS
                </Text>
              </Pressable>
            </View>
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07090E',
  },
  map: {
    ...StyleSheet.absoluteFill,
  },
  userMarkerWrapper: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPulseRing: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(56, 232, 225, 0.45)',
    borderWidth: 1,
    borderColor: '#38E8E1',
  },
  userCore: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#38E8E1',
    borderWidth: 2,
    borderColor: '#07090E',
  },
  curiosityPin: {
    width: 24,
    height: 24,
    borderRadius: 7,
    transform: [{ rotate: '45deg' }],
    backgroundColor: '#1E1B18',
    borderWidth: 1.5,
    borderColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  curiosityPinDiscovered: {
    backgroundColor: '#FBBF24',
  },
  curiosityPinSelected: {
    width: 30,
    height: 30,
    backgroundColor: '#FBBF24',
    borderColor: '#FFFFFF',
    borderWidth: 2,
  },
  curiosityGlyph: {
    transform: [{ rotate: '-45deg' }],
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '900',
  },
  curiosityGlyphDark: {
    color: '#0A0A0C',
  },
  pinWrapper: {
    width: 66,
    height: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinPulseRing: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(56, 232, 225, 0.35)',
    borderWidth: 1.5,
    borderColor: '#38E8E1',
  },
  pinPulseRingArrived: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(56, 232, 225, 0.48)',
    borderWidth: 2,
  },
  pinBubble: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#121722',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinVisited: {
    backgroundColor: '#10B981',
    borderColor: '#07090E',
  },
  pinGem: {
    backgroundColor: '#FBBF24',
    borderColor: '#07090E',
  },
  pinCurrent: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#38E8E1',
    borderColor: '#07090E',
    borderWidth: 2.5,
  },
  pinText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  pinTextDark: {
    color: '#07090E',
  },
  topOverlayStack: {
    position: 'absolute',
    left: 16,
    right: 16,
    gap: 8,
  },
  whisperBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(10, 12, 18, 0.94)',
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.38)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
  },
  whisperBannerApproaching: {
    borderColor: '#38E8E1',
    borderWidth: 1.25,
  },
  whisperBannerCuriosity: {
    borderColor: 'rgba(251, 191, 36, 0.75)',
    borderWidth: 1,
  },
  whisperBannerArrived: {
    backgroundColor: '#38E8E1',
    borderColor: '#38E8E1',
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  whisperGlyphBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 232, 225, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  whisperGlyphBoxArrived: {
    backgroundColor: 'rgba(10, 10, 12, 0.14)',
  },
  whisperGlyphBoxCuriosity: {
    backgroundColor: 'rgba(251, 191, 36, 0.18)',
  },
  whisperGlyph: {
    color: '#38E8E1',
    fontSize: 17,
    fontWeight: '900',
  },
  whisperGlyphDark: {
    color: '#0A0A0C',
  },
  whisperGlyphCuriosity: {
    color: '#FBBF24',
  },
  whisperBadge: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginBottom: 2,
  },
  whisperBadgeDark: {
    color: '#0A0A0C',
    fontWeight: '900',
  },
  whisperBadgeCuriosity: {
    color: '#FBBF24',
  },
  whisperClue: {
    color: '#F3F4F6',
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 17,
  },
  whisperClueDark: {
    color: '#0A0A0C',
    fontWeight: '700',
  },
  whisperMeta: {
    color: '#9CA3AF',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.3,
    marginTop: 4,
  },
  whisperMetaDark: {
    color: 'rgba(10, 10, 12, 0.8)',
  },
  whisperMetaCuriosity: {
    color: '#FDE68A',
  },
  turnTextCol: {
    flex: 1,
  },
  mapActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  controlPill: {
    backgroundColor: 'rgba(10, 12, 18, 0.88)',
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
  },
  controlPillActive: {
    backgroundColor: '#38E8E1',
  },
  controlPillText: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  controlPillTextActive: {
    color: '#07090E',
  },
  bottomCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: 'rgba(10, 12, 18, 0.95)',
    borderRadius: 20,
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    padding: 16,
    gap: 6,
  },
  bottomCardCuriosity: {
    borderColor: 'rgba(251, 191, 36, 0.65)',
  },
  bottomCardArrived: {
    borderWidth: 1.5,
    borderColor: '#38E8E1',
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stopCounter: {
    color: '#38E8E1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  curiosityBadge: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  curiosityHint: {
    color: '#FBBF24',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  storyLink: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  placeTitle: {
    color: '#FFFFFF',
    fontSize: 17.5,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  eventSubtitle: {
    color: '#C6CDD8',
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 4,
  },
  curiositySubtitle: {
    color: '#FDE68A',
    fontSize: 12,
    fontWeight: '700',
  },
  curiosityBody: {
    color: '#D1D5DB',
    fontSize: 12.5,
    lineHeight: 17,
    marginBottom: 4,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  ctaButton: {
    flex: 1,
    backgroundColor: '#38E8E1',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ctaButtonSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  ctaText: {
    color: '#0A0A0C',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  ctaTextSecondary: {
    color: '#FFFFFF',
  },
});