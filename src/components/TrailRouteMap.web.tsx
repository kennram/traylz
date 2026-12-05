import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';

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

let leafletPromise: Promise<any> | null = null;

function ensureLeafletLoaded(): Promise<any> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if ((window as any).L) return Promise.resolve((window as any).L);
  if (leafletPromise) return leafletPromise;

  leafletPromise = new Promise((resolve, reject) => {
    if (!document.getElementById('traylz-leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'traylz-leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (!document.getElementById('traylz-leaflet-pulse-css')) {
      const style = document.createElement('style');
      style.id = 'traylz-leaflet-pulse-css';
      style.textContent = `
        @keyframes traylzPulse {
          0% { transform: scale(0.85); opacity: 0.75; }
          70% { transform: scale(1.75); opacity: 0.25; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        .traylz-leaflet-map .leaflet-control-attribution {
          background: rgba(7, 9, 14, 0.7) !important;
          color: #6b768c !important;
          font-size: 9px !important;
        }
        .traylz-leaflet-map .leaflet-control-attribution a {
          color: #38E8E1 !important;
        }
      `;
      document.head.appendChild(style);
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => resolve((window as any).L);
    script.onerror = reject;
    document.body.appendChild(script);
  });

  return leafletPromise;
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
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const overlayLayerRef = useRef<any>(null);

  const [leafletReady, setLeafletReady] = useState(false);
  const [selectedStopIndex, setSelectedStopIndex] = useState(currentStopIndex);
  const [legDataList, setLegDataList] = useState<RouteLegData[]>([]);
  const [userToStopLeg, setUserToStopLeg] = useState<RouteLegData | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [followUser, setFollowUser] = useState(false);

  const isArrived = proximity === 'arrived';

  // Arrival chime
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

  // Fetch live turn-by-turn walking route from User's current GPS -> Active Stop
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

  // Initialize Leaflet Map instance
  useEffect(() => {
    let cancelled = false;

    ensureLeafletLoaded().then((L) => {
      if (cancelled || !L || !mapContainerRef.current || mapInstanceRef.current) {
        return;
      }

      const initialLat = focusedStop?.gps?.lat ?? 53.3438;
      const initialLng = focusedStop?.gps?.lng ?? -6.2546;

      const map = L.map(mapContainerRef.current, {
        center: [initialLat - 0.0015, initialLng],
        zoom: 15,
        zoomControl: false,
      });

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 20,
        }
      ).addTo(map);

      overlayLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setLeafletReady(true);

      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        overlayLayerRef.current = null;
      }
    };
  }, []);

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

  const geofenceRadius = activeStop?.gps?.geofence_radius_m || 25;

  // Render Polylines, Geofence Circle, User Marker, and Waypoint Pins
  useEffect(() => {
    const L = (window as any)?.L;
    const layerGroup = overlayLayerRef.current;
    if (!leafletReady || !L || !layerGroup) return;

    layerGroup.clearLayers();

    // Active Landmark Geofence Zone Ring
    if (activeStop?.gps) {
      L.circle([activeStop.gps.lat, activeStop.gps.lng], {
        radius: geofenceRadius,
        fillColor: '#38E8E1',
        fillOpacity: isArrived ? 0.24 : 0.08,
        color: '#38E8E1',
        opacity: isArrived ? 0.9 : 0.35,
        weight: isArrived ? 2 : 1,
      }).addTo(layerGroup);
    }

    // Completed Trail Path (Emerald)
    if (completedStreetCoords.length > 1) {
      L.polyline(
        completedStreetCoords.map((c) => [c.latitude, c.longitude]),
        {
          color: '#10B981',
          weight: 4,
          lineCap: 'round',
          lineJoin: 'round',
        }
      ).addTo(layerGroup);
    }

    // Upcoming Trail Path (Electric Cyan)
    if (remainingStreetCoords.length > 1) {
      L.polyline(
        remainingStreetCoords.map((c) => [c.latitude, c.longitude]),
        {
          color: '#38E8E1',
          weight: 3.5,
          dashArray: '7, 5',
          lineCap: 'round',
          lineJoin: 'round',
        }
      ).addTo(layerGroup);
    }

    // Live User GPS -> Active Landmark Street Path
    if (!isArrived && userToStopLeg && userToStopLeg.coordinates.length > 1) {
      L.polyline(
        userToStopLeg.coordinates.map((c) => [c.latitude, c.longitude]),
        {
          color: '#FBBF24',
          weight: 4,
          lineCap: 'round',
          lineJoin: 'round',
        }
      ).addTo(layerGroup);
    }

    // Custom Pulsing Cyan User GPS Marker
    if (userLocation) {
      const userIcon = L.divIcon({
        className: '',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        html: `
          <div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;position:relative;">
            <div style="position:absolute;width:26px;height:26px;border-radius:13px;background:rgba(56,232,225,0.45);border:1px solid #38E8E1;animation:traylzPulse 2s ease-out infinite;"></div>
            <div style="width:14px;height:14px;border-radius:7px;background:#38E8E1;border:2px solid #07090E;position:relative;z-index:2;"></div>
          </div>
        `,
      });
      L.marker([userLocation.lat, userLocation.lng], {
        icon: userIcon,
        interactive: false,
      }).addTo(layerGroup);
    }

    // Landmark Waypoint Pins
    validStops.forEach((stop) => {
      const idx = stop.originalIndex;
      const isCurrent = idx === currentStopIndex;
      const isSelected = idx === selectedStopIndex;
      const isVisited = idx < currentStopIndex;
      const isGem = Boolean(stop.event?.is_hidden_gem);

      let bg = '#121722';
      let border = '#FFFFFF';
      let textColor = '#FFFFFF';
      let size = 30;
      let borderWidth = 2;

      if (isVisited) {
        bg = '#10B981';
        border = '#07090E';
        textColor = '#07090E';
      } else if (isGem && !isCurrent) {
        bg = '#FBBF24';
        border = '#07090E';
        textColor = '#07090E';
      }

      if (isCurrent || isSelected) {
        bg = '#38E8E1';
        border = '#07090E';
        textColor = '#07090E';
        size = 36;
        borderWidth = 2.5;
      }

      const ringSize = isArrived ? 44 : 38;
      const pulseRingHtml = isCurrent
        ? `<div style="position:absolute;width:${ringSize}px;height:${ringSize}px;border-radius:${ringSize / 2}px;background:rgba(56,232,225,${isArrived ? 0.48 : 0.35});border:${isArrived ? 2 : 1.5}px solid #38E8E1;animation:traylzPulse ${isArrived ? 1.3 : 2}s ease-out infinite;"></div>`
        : '';

      const pinIcon = L.divIcon({
        className: '',
        iconSize: [66, 66],
        iconAnchor: [33, 33],
        html: `
          <div style="width:66px;height:66px;display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;">
            ${pulseRingHtml}
            <div style="width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${bg};border:${borderWidth}px solid ${border};display:flex;align-items:center;justify-content:center;color:${textColor};font-size:12px;font-weight:900;font-family:system-ui,-apple-system,sans-serif;position:relative;z-index:2;">
              ${isVisited ? '✓' : idx + 1}
            </div>
          </div>
        `,
      });

      const marker = L.marker([stop.gps.lat, stop.gps.lng], {
        icon: pinIcon,
      }).addTo(layerGroup);

      marker.on('click', () => {
        setFollowUser(false);
        setSelectedStopIndex(idx);
      });
    });
  }, [
    leafletReady,
    activeStop,
    geofenceRadius,
    isArrived,
    completedStreetCoords,
    remainingStreetCoords,
    userToStopLeg,
    userLocation,
    validStops,
    currentStopIndex,
    selectedStopIndex,
  ]);

  // Smoothly follow user when Follow Mode is enabled
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (leafletReady && followUser && userLocation && map) {
      map.flyTo([userLocation.lat - 0.0006, userLocation.lng], 17, {
        duration: 0.5,
      });
    }
  }, [leafletReady, followUser, userLocation]);

  // Center on selected stop
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (leafletReady && !followUser && focusedStop?.gps && map) {
      const zoom = isArrived && isViewingActiveStop ? 17 : 15;
      const latOffset = isArrived && isViewingActiveStop ? 0.0007 : 0.0018;
      map.flyTo(
        [focusedStop.gps.lat - latOffset, focusedStop.gps.lng],
        zoom,
        { duration: 0.55 }
      );
    }
  }, [leafletReady, focusedStop, followUser, isArrived, isViewingActiveStop]);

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
    const L = (window as any)?.L;
    const map = mapInstanceRef.current;
    if (L && map && stopCoordinates.length > 0) {
      const bounds = L.latLngBounds(
        stopCoordinates.map((c) => [c.latitude, c.longitude])
      );
      map.fitBounds(bounds, {
        paddingTopLeft: [48, 150],
        paddingBottomRight: [48, 250],
        animate: true,
      });
    }
  };

  const currentLeg =
    userToStopLeg ||
    (currentStopIndex > 0 ? legDataList[currentStopIndex - 1] : legDataList[0]);

  const etaMinutes = currentLeg?.durationSeconds
    ? Math.max(1, Math.round(currentLeg.durationSeconds / 60))
    : null;

  return (
    <View style={styles.container}>
      {/* Interactive Leaflet Map Container */}
      <div
        ref={mapContainerRef}
        className="traylz-leaflet-map"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          backgroundColor: '#07090E',
          zIndex: 0,
        }}
      />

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
                {isArrived && isViewingActiveStop
                  ? 'OPEN STORY →'
                  : 'BACK TO TRAIL →'}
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
    position: 'relative',
  },
  topOverlayStack: {
    position: 'absolute',
    top: 102,
    left: 16,
    right: 16,
    gap: 8,
    zIndex: 10,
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
    zIndex: 10,
  },
  bottomCardArrived: {
    borderWidth: 1.5,
    borderColor: '#38E8E1',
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
