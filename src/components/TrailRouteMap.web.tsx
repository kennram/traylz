import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import {
  HISTORY_CURIOSITIES,
  TrailCuriosity,
} from '../data/dublin/history';
import { TEMPLE_BAR_CURIOSITIES } from '../data/dublin/templeBar';

const ARRIVAL_CHIME_URI =
  'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';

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
        .traylz-leaflet-map.traylz-dark-tiles .leaflet-tile-pane {
          filter: invert(100%) hue-rotate(180deg) brightness(88%) contrast(92%) saturate(75%);
        }
        .traylz-leaflet-map .leaflet-control-attribution {
          background: rgba(7, 9, 14, 0.72) !important;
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
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const overlayLayerRef = useRef<any>(null);

  const [leafletReady, setLeafletReady] = useState(false);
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

  // Fetch footpath-by-footpath pedestrian paths between all trail stops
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

  // Fetch live walking route from User's current GPS -> Active Stop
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

  // Initialize Leaflet Map instance with keyless OpenStreetMap tiles
  useEffect(() => {
    let cancelled = false;

    ensureLeafletLoaded().then((L) => {
      if (cancelled || !L || !mapContainerRef.current || mapInstanceRef.current) {
        return;
      }

      const initialLat = focusedStop?.gps?.lat ?? 53.3705;
      const initialLng = focusedStop?.gps?.lng ?? -6.1755;

      const map = L.map(mapContainerRef.current, {
        center: [initialLat - 0.0014, initialLng],
        zoom: 15,
        zoomControl: false,
      });

      const tileLayer = L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }
      ).addTo(map);

      tileLayerRef.current = tileLayer;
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
        tileLayerRef.current = null;
        overlayLayerRef.current = null;
      }
    };
  }, []);

  // Toggle obsidian Night filter vs natural Day tiles cleanly
  useEffect(() => {
    if (!leafletReady || !mapContainerRef.current) return;
    if (isHighContrastDay) {
      mapContainerRef.current.classList.remove('traylz-dark-tiles');
    } else {
      mapContainerRef.current.classList.add('traylz-dark-tiles');
    }
  }, [leafletReady, isHighContrastDay]);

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

  // Render Polylines, Geofence Circle, User Marker, Curiosities, and Waypoint Pins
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
        fillOpacity: isArrived ? 0.24 : 0.09,
        color: '#38E8E1',
        opacity: isArrived ? 0.9 : 0.42,
        weight: isArrived ? 2 : 1.25,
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
          color: '#0EA5E9',
          weight: 4,
          dashArray: '7, 5',
          lineCap: 'round',
          lineJoin: 'round',
        }
      ).addTo(layerGroup);
    }

    // Live User GPS -> Active Landmark Path (Only when Compass tracking is active)
    if (
      !isArrived &&
      followUser &&
      userToStopLeg &&
      userToStopLeg.coordinates.length > 1
    ) {
      L.polyline(
        userToStopLeg.coordinates.map((c) => [c.latitude, c.longitude]),
        {
          color: '#F59E0B',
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

    // Passing Monuments & Curiosities (Ambient ✦ Diamond Pins for this trail)
    trailCuriosities.forEach((curiosity) => {
      const isSelected = selectedCuriosity?.id === curiosity.id;
      const isDiscovered = discoveredCuriosityIds.includes(curiosity.id);
      const size = isSelected ? 30 : 24;
      const bg = isDiscovered || isSelected ? '#FBBF24' : '#1E1B18';
      const border = isSelected ? '#FFFFFF' : '#FBBF24';
      const glyphColor = isDiscovered || isSelected ? '#0A0A0C' : '#FBBF24';

      const curiosityIcon = L.divIcon({
        className: '',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: `
          <div style="width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
            <div style="width:${size}px;height:${size}px;border-radius:7px;transform:rotate(45deg);background:${bg};border:${isSelected ? 2 : 1.5}px solid ${border};display:flex;align-items:center;justify-content:center;">
              <span style="transform:rotate(-45deg);color:${glyphColor};font-size:11px;font-weight:900;line-height:1;">✦</span>
            </div>
          </div>
        `,
      });

      const marker = L.marker([curiosity.lat, curiosity.lng], {
        icon: curiosityIcon,
      }).addTo(layerGroup);

      marker.on('click', () => {
        setFollowUser(false);
        setSelectedCuriosity(curiosity);
        mapInstanceRef.current?.flyTo(
          [curiosity.lat - 0.001, curiosity.lng],
          16,
          { duration: 0.45 }
        );
      });
    });

    // Main Chapter Waypoint Pins (1–6)
    validStops.forEach((stop) => {
      const idx = stop.originalIndex;
      const isCurrent = idx === currentStopIndex;
      const isSelected = !selectedCuriosity && idx === selectedStopIndex;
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
        setSelectedCuriosity(null);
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
    followUser,
    userLocation,
    trailCuriosities,
    selectedCuriosity,
    discoveredCuriosityIds,
    validStops,
    currentStopIndex,
    selectedStopIndex,
  ]);

  // Smoothly follow user when Compass mode is enabled
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (leafletReady && followUser && userLocation && map) {
      map.flyTo([userLocation.lat - 0.0005, userLocation.lng], 17, {
        duration: 0.5,
      });
    }
  }, [leafletReady, followUser, userLocation]);

  // Center on selected stop
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (
      leafletReady &&
      !followUser &&
      focusedStop?.gps &&
      map &&
      !selectedCuriosity
    ) {
      const zoom = isArrived && isViewingActiveStop ? 17 : 15;
      const latOffset = isArrived && isViewingActiveStop ? 0.0006 : 0.0014;
      map.flyTo(
        [focusedStop.gps.lat - latOffset, focusedStop.gps.lng],
        zoom,
        { duration: 0.55 }
      );
    }
  }, [
    leafletReady,
    focusedStop,
    followUser,
    isArrived,
    isViewingActiveStop,
    selectedCuriosity,
  ]);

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
    const L = (window as any)?.L;
    const map = mapInstanceRef.current;
    if (L && map && stopCoordinates.length > 0) {
      const bounds = L.latLngBounds(
        stopCoordinates.map((c) => [c.latitude, c.longitude])
      );
      map.fitBounds(bounds, {
        paddingTopLeft: [48, insets.top + 115],
        paddingBottomRight: [48, Math.max(insets.bottom, 12) + 245],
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
      {/* Interactive Leaflet Map Container */}
      <div
        ref={mapContainerRef}
        className="traylz-leaflet-map traylz-dark-tiles"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          backgroundColor: '#07090E',
          zIndex: 0,
        }}
      />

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
    position: 'relative',
  },
  topOverlayStack: {
    position: 'absolute',
    left: 16,
    right: 16,
    gap: 8,
    zIndex: 10,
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
    zIndex: 10,
  },
  bottomCardCuriosity: {
    borderColor: 'rgba(251, 191, 36, 0.65)',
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