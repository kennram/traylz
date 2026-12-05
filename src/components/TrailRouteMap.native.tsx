import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';

// Subtle harmonic arrival chime (swap with a local require('@/assets/sounds/arrival.mp3') anytime)
const ARRIVAL_CHIME_URI =
  'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';

export interface TrailMapStop {
  event: any;
  place: any;
  sequenceOrder?: number;
}

interface TrailRouteMapProps {
  stops: TrailMapStop[];
  currentStopIndex: number;
  userLocation?: { lat: number; lng: number } | null;
  proximity: 'far' | 'approaching' | 'arrived';
  isLiveGpsActive?: boolean;
  onEnableLiveGps?: () => void;
  onEnterAR: () => void;
  onSwitchToStory: () => void;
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
  nextStepDistanceMeters: number;
}

const OBSIDIAN_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#07090e' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5c667a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#07090e' }] },
  {
    featureType: 'administrative.neighborhood',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#38e8e1' }, { lightness: -35 }],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#0b0e16' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#091414' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#141a26' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#0b0e14' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#1d2638' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#232f45' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#6b768c' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#03060c' }],
  },
];

const ROUTE_CACHE: Record<string, RouteLegData> = {};

function formatTurnInstruction(step: any): string {
  if (!step) return 'Follow highlighted route';
  const type = step.maneuver?.type || '';
  const modifier = step.maneuver?.modifier || '';
  const street = step.name ? ` onto ${step.name}` : '';

  if (type === 'arrive') return 'Arrive at destination';
  if (type === 'depart') return `Head ${modifier || 'forward'}${street}`;
  if (type === 'turn') return `Turn ${modifier}${street}`;
  if (type === 'continue' || type === 'new name') {
    return `Continue${street}`;
  }
  if (modifier) return `Keep ${modifier}${street}`;
  return street ? `Follow ${step.name}` : 'Continue along path';
}

async function fetchWalkingLeg(
  from: LatLng,
  to: LatLng
): Promise<RouteLegData> {
  const key = `${from.latitude.toFixed(4)},${from.longitude.toFixed(
    4
  )}->${to.latitude.toFixed(4)},${to.longitude.toFixed(4)}`;

  if (ROUTE_CACHE[key]) {
    return ROUTE_CACHE[key];
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/foot/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Routing failed');
    const json = await res.json();
    const route = json?.routes?.[0];
    const coords: [number, number][] | undefined =
      route?.geometry?.coordinates;

    if (!coords || coords.length === 0) throw new Error('No coords');

    const steps = route?.legs?.[0]?.steps || [];
    const activeStep = steps.length > 1 ? steps[1] : steps[0];

    const data: RouteLegData = {
      coordinates: coords.map(([lng, lat]) => ({
        latitude: lat,
        longitude: lng,
      })),
      distanceMeters: Math.round(route.distance ?? 0),
      durationSeconds: Math.round(route.duration ?? 0),
      nextInstruction: formatTurnInstruction(activeStep),
      nextStepDistanceMeters: Math.round(activeStep?.distance ?? 0),
    };

    ROUTE_CACHE[key] = data;
    return data;
  } catch {
    return {
      coordinates: [from, to],
      distanceMeters: 0,
      durationSeconds: 0,
      nextInstruction: 'Walk toward highlighted waypoint',
      nextStepDistanceMeters: 0,
    };
  }
}

export default function TrailRouteMap({
  stops,
  currentStopIndex,
  userLocation,
  proximity,
  isLiveGpsActive = false,
  onEnableLiveGps,
  onEnterAR,
  onSwitchToStory,
}: TrailRouteMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const [selectedStopIndex, setSelectedStopIndex] = useState(currentStopIndex);
  const [legDataList, setLegDataList] = useState<RouteLegData[]>([]);
  const [userToStopLeg, setUserToStopLeg] = useState<RouteLegData | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [followUser, setFollowUser] = useState(false);

  const isArrived = proximity === 'arrived';

  // Continuous radar pulse animation for active node & user beacon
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

  // Arrival sound chime using expo-audio
  const arrivalPlayer = useAudioPlayer({ uri: ARRIVAL_CHIME_URI });
  const prevProximityRef = useRef(proximity);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (prevProximityRef.current !== 'arrived' && proximity === 'arrived') {
      try {
        arrivalPlayer.seekTo(0);
        arrivalPlayer.play();
      } catch {}
    }
    prevProximityRef.current = proximity;
  }, [proximity, arrivalPlayer]);

  useEffect(() => {
    setSelectedStopIndex(currentStopIndex);
  }, [currentStopIndex]);

  // Automatically release camera follow lock upon arrival so the landmark takes center stage
  useEffect(() => {
    if (isArrived) {
      setFollowUser(false);
    }
  }, [isArrived]);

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

  // Fetch street-by-street pedestrian paths between all trail stops
  useEffect(() => {
    let cancelled = false;
    if (stopCoordinates.length < 2) {
      setLegDataList([]);
      return;
    }

    setIsRouting(true);
    Promise.all(
      stopCoordinates.slice(0, -1).map((from, idx) =>
        fetchWalkingLeg(from, stopCoordinates[idx + 1])
      )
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
  }, [stopCoordinates]);

  const activeStop = validStops[currentStopIndex] || validStops[0];
  const focusedStop = validStops[selectedStopIndex] || activeStop;
  const isViewingActiveStop = selectedStopIndex === currentStopIndex;

  // Fetch live turn-by-turn walking route from User's current GPS -> Active Stop (while walking)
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

  // Smoothly follow the user's footsteps as they walk when Follow Mode is enabled
  useEffect(() => {
    if (followUser && userLocation && mapRef.current) {
      mapRef.current.animateCamera(
      {
        center: {
          latitude: userLocation.lat - 0.0008,
          longitude: userLocation.lng,
        },
        pitch: 45,
        zoom: 17,
      },
      { duration: 500 }
    );
    }
  }, [followUser, userLocation]);

  // Center on selected stop (zoom closer when arrived at landmark)
  useEffect(() => {
    if (!followUser && focusedStop?.gps && mapRef.current) {
      const delta = isArrived && isViewingActiveStop ? 0.0055 : 0.015;
      const latOffset = isArrived && isViewingActiveStop ? 0.0009 : 0.0022;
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
  }, [focusedStop, followUser, isArrived, isViewingActiveStop]);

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
        latitude: focusedStop.gps.lat - 0.002,
        longitude: focusedStop.gps.lng,
        latitudeDelta: 0.018,
        longitudeDelta: 0.018,
      };
    }
    return {
      latitude: 53.3438,
      longitude: -6.2546,
      latitudeDelta: 0.035,
      longitudeDelta: 0.035,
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
    if (stopCoordinates.length > 0 && mapRef.current) {
      mapRef.current.fitToCoordinates(stopCoordinates, {
        edgePadding: { top: 150, right: 48, bottom: 250, left: 48 },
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

  return (
    <View style={styles.container}>
      <MapView
      ref={mapRef}
      style={styles.map}
      initialRegion={initialRegion}
      mapType={Platform.OS === 'ios' ? 'mutedStandard' : 'standard'}
      userInterfaceStyle="dark"
      customMapStyle={OBSIDIAN_MAP_STYLE}
      showsUserLocation={false}
      showsBuildings={false}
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
                : 'rgba(56, 232, 225, 0.08)'
            }
            strokeColor={
              isArrived
                ? 'rgba(56, 232, 225, 0.9)'
                : 'rgba(56, 232, 225, 0.35)'
            }
            strokeWidth={isArrived ? 2 : 1}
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
            strokeColor="#38E8E1"
            strokeWidth={3.5}
            lineDashPattern={[7, 5]}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {/* Live User GPS -> Active Landmark Street Path (While Walking) */}
        {!isArrived && userToStopLeg && userToStopLeg.coordinates.length > 1 && (
          <Polyline
            coordinates={userToStopLeg.coordinates}
            strokeColor="#FBBF24"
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

        {/* Landmark Waypoint Pins */}
        {validStops.map((stop) => {
          const idx = stop.originalIndex;
          const isCurrent = idx === currentStopIndex;
          const isSelected = idx === selectedStopIndex;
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

      {/* Dark Nocturnal Contrast Veil so Map Matches #0A0A0C Brand */}
      <View style={styles.darkAtmosphereTint} pointerEvents="none" />

      {/* Top Turn-by-Turn Walking Strip OR Arrival Unlocked Banner */}
      <View style={styles.topOverlayStack} pointerEvents="box-none">
        {isArrived ? (
          <Pressable
            onPress={onSwitchToStory}
            style={({ pressed }) => [
              styles.arrivalBanner,
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={styles.arrivalIconBox}>
              <Text style={styles.arrivalGlyph}>✦</Text>
            </View>
            <View style={styles.turnTextCol}>
              <Text style={styles.arrivalTitle}>
                YOU’VE ARRIVED • STORY UNLOCKED
              </Text>
              <Text style={styles.arrivalSubtitle} numberOfLines={1}>
                Tap to read & listen to {activeStop?.place?.name}
              </Text>
            </View>
            <Text style={styles.arrivalChevron}>→</Text>
          </Pressable>
        ) : (
          currentLeg && (
            <View style={styles.turnBanner}>
              <View style={styles.turnIconBox}>
                <Text style={styles.turnArrow}>↱</Text>
              </View>
              <View style={styles.turnTextCol}>
                <Text style={styles.turnInstruction} numberOfLines={1}>
                  {currentLeg.nextInstruction}
                </Text>
                <Text style={styles.turnMeta}>
                  {currentLeg.distanceMeters > 0
                    ? `${currentLeg.distanceMeters}m • ${etaMinutes} min walk`
                    : `Stop ${currentStopIndex + 1} of ${validStops.length}`}
                </Text>
              </View>
              {isRouting && <ActivityIndicator size="small" color="#38E8E1" />}
            </View>
          )
        )}

        <View style={styles.mapActionRow}>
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
                {followUser ? '◉ TRACKING YOU' : '◎ FOLLOW ME'}
              </Text>
            </Pressable>
          )}

          <Pressable onPress={handleFitAllStops} style={styles.controlPill}>
            <Text style={styles.controlPillText}>
              ⌖ ROUTE ({validStops.length})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bottom Selected/Active Stop Card */}
      {focusedStop && (
        <View
          style={[
            styles.bottomCard,
            isArrived && isViewingActiveStop && styles.bottomCardArrived,
          ]}
        >
          <View style={styles.cardTopRow}>
            <Text style={styles.stopCounter}>
              {isArrived && isViewingActiveStop
                ? `✦ ON SITE • STOP ${selectedStopIndex + 1} OF ${validStops.length}`
                : `STOP ${selectedStopIndex + 1} OF ${validStops.length}${
                    focusedStop.event?.is_hidden_gem ? '  •  ★ HIDDEN GEM' : ''
                  }`}
            </Text>
            <Pressable onPress={onSwitchToStory}>
              <Text style={styles.storyLink}>
                {isArrived && isViewingActiveStop ? 'OPEN STORY →' : 'BACK TO TRAIL →'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.placeTitle} numberOfLines={1}>
            {focusedStop.place?.name?.toUpperCase()}
          </Text>
          <Text style={styles.eventSubtitle} numberOfLines={1}>
            {focusedStop.event?.title}
          </Text>

          {isArrived && isViewingActiveStop ? (
            <View style={styles.ctaRow}>
              <Pressable onPress={onSwitchToStory} style={styles.ctaButton}>
                <Text style={styles.ctaText}>► UNLOCKED STORY</Text>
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
          ) : (
            <View style={styles.ctaRow}>
              <Pressable
                onPress={handleToggleFollow}
                style={[
                  styles.ctaButton,
                  !followUser && styles.ctaButtonSecondary,
                ]}
              >
                <Text
                  style={[
                    styles.ctaText,
                    !followUser && styles.ctaTextSecondary,
                  ]}
                >
                  {followUser ? '◉ WALKING LIVE' : '◎ WALK ROUTE'}
                </Text>
              </Pressable>

              <Pressable onPress={onEnterAR} style={styles.ctaButton}>
                <Text style={styles.ctaText}>❖ AR LENS</Text>
              </Pressable>
            </View>
          )}
        </View>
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
  darkAtmosphereTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(7, 9, 14, 0.24)',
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
    top: 102,
    left: 16,
    right: 16,
    gap: 8,
  },
  turnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 12, 18, 0.92)',
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  arrivalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#38E8E1',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  arrivalIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(10, 10, 12, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrivalGlyph: {
    color: '#0A0A0C',
    fontSize: 17,
    fontWeight: '900',
  },
  arrivalTitle: {
    color: '#0A0A0C',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  arrivalSubtitle: {
    color: 'rgba(10, 10, 12, 0.82)',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 1,
  },
  arrivalChevron: {
    color: '#0A0A0C',
    fontSize: 18,
    fontWeight: '900',
  },
  turnIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 232, 225, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnArrow: {
    color: '#38E8E1',
    fontSize: 18,
    fontWeight: '900',
  },
  turnTextCol: {
    flex: 1,
  },
  turnInstruction: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  turnMeta: {
    color: '#38E8E1',
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 1,
  },
  mapActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  controlPill: {
    backgroundColor: 'rgba(10, 12, 18, 0.9)',
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  controlPillActive: {
    backgroundColor: '#38E8E1',
  },
  controlPillText: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  controlPillTextActive: {
    color: '#07090E',
  },
  bottomCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 104,
    backgroundColor: 'rgba(10, 12, 18, 0.94)',
    borderRadius: 20,
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    padding: 16,
    gap: 6,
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
    letterSpacing: 1.6,
  },
  storyLink: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  placeTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  eventSubtitle: {
    color: '#C6CDD8',
    fontSize: 12.5,
    fontWeight: '600',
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
    letterSpacing: 1.5,
  },
  ctaTextSecondary: {
    color: '#FFFFFF',
  },
});