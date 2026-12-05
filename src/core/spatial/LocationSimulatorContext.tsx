import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import * as Location from 'expo-location';
import {
  Trail,
  Person,
  ResolvedTrailStop,
} from '@/src/core/graph/types';
import {
  getTrailById,
  getTrailStops,
  getPersonById,
} from '@/src/core/graph/graphEngine';
import { TRAILS, PEOPLE } from '@/src/core/graph/cities/dublinSeedGraph';

// ---------------------------------------------------------------------------
// 1. Types & Math Helpers
// ---------------------------------------------------------------------------

export type ProximityTier = 'far' | 'approaching' | 'arrived';
export type LocationMode = 'simulator' | 'live';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  altitude?: number | null;
  accuracy?: number | null;
  heading?: number | null;
}

export interface LocationSimulatorContextType {
  // Active Trail & Stop State
  activeTrailId: string;
  setActiveTrailId: (trailId: string) => void;
  currentStopIndex: number;
  setCurrentStopIndex: (index: number) => void;
  nextStop: () => boolean;
  prevStop: () => boolean;
  completeCurrentStop: () => void;

  // Resolved Graph Entities
  activeTrail: Trail | null;
  activePerson: Person | null;
  stops: ResolvedTrailStop[];
  currentStop: ResolvedTrailStop | null;

  // Spatial Telemetry
  distanceMeters: number;
  bearingDegrees: number;
  proximity: ProximityTier;
  userLocation: LocationCoordinates | null;

  // Simulator vs Live GPS Mode
  mode: LocationMode;
  setMode: (mode: LocationMode) => void;
  simulatedDistance: number;
  setSimulatedDistance: (distance: number) => void;
  quickStep: (preset: 'far' | 'approaching' | 'arrived' | number) => void;

  // Hardware GPS Telemetry
  isLiveGpsActive: boolean;
  gpsError: string | null;
  refreshLiveGps: () => Promise<void>;
}

/**
 * Calculates great-circle Haversine distance in meters between two coordinates.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Calculates initial compass bearing in degrees (0–360°) from point 1 to point 2.
 */
export function calculateCompassBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  const bearing = ((θ * 180) / Math.PI + 360) % 360;

  return Math.round(bearing);
}

/**
 * Three-tier proximity classification:
 * - 'far': > 100m
 * - 'approaching': 25m – 100m
 * - 'arrived': < 25m
 */
export function getProximityTier(distanceMeters: number): ProximityTier {
  if (distanceMeters > 100) return 'far';
  if (distanceMeters >= 25) return 'approaching';
  return 'arrived';
}

// ---------------------------------------------------------------------------
// 2. Context & Provider
// ---------------------------------------------------------------------------

const LocationSimulatorContext = createContext<LocationSimulatorContextType | undefined>(
  undefined
);

const DEFAULT_TRAIL_ID = 'trail_joyce_ulysses';
const DEFAULT_SIM_DISTANCE = 250; // Far preset default

export function LocationSimulatorProvider({ children }: { children: ReactNode }) {
  // 1. Trail & Stop Selection
  const [activeTrailId, setActiveTrailIdState] = useState<string>(DEFAULT_TRAIL_ID);
  const [currentStopIndex, setCurrentStopIndexState] = useState<number>(0);

  // 2. Spatial Mode ('simulator' | 'live')
  const [mode, setModeState] = useState<LocationMode>('simulator');
  const [simulatedDistance, setSimulatedDistanceState] = useState<number>(DEFAULT_SIM_DISTANCE);

  // 3. Hardware GPS State
  const [userLocation, setUserLocation] = useState<LocationCoordinates | null>(null);
  const [isLiveGpsActive, setIsLiveGpsActive] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const watchSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  // Resolve Trail & Stops from Graph
  const activeTrail = useMemo(() => {
    return getTrailById(activeTrailId) || TRAILS[0];
  }, [activeTrailId]);

  const activePerson = useMemo(() => {
    if (!activeTrail?.featured_person_id) return PEOPLE[0];
    return getPersonById(activeTrail.featured_person_id) || PEOPLE[0];
  }, [activeTrail]);

  const stops = useMemo(() => {
    const resolved = getTrailStops(activeTrailId);
    return resolved.length > 0 ? resolved : getTrailStops(DEFAULT_TRAIL_ID);
  }, [activeTrailId]);

  // Clamp current stop index
  const safeStopIndex = Math.min(Math.max(currentStopIndex, 0), Math.max(stops.length - 1, 0));
  const currentStop = stops[safeStopIndex] || stops[0] || null;

  // Target Stop Coordinates
  const targetGps = useMemo(() => {
    if (currentStop?.place?.spatial_anchors?.gps) {
      return {
        lat: currentStop.place.spatial_anchors.gps.lat,
        lng: currentStop.place.spatial_anchors.gps.lng,
      };
    }
    // Dublin city center default fallback (Grafton / Duke St area)
    return { lat: 53.3419, lng: -6.2592 };
  }, [currentStop]);

  // Compute Simulated User Location based on target and simulatedDistance
  // We place the user at 215° SW of landmark so compass bearing to landmark is 35° NE
  const simulatedUserLocation = useMemo<LocationCoordinates>(() => {
    const bearingFromLandmark = 215; // SW
    const rad = (bearingFromLandmark * Math.PI) / 180;
    const deltaLat = (simulatedDistance / 111320) * Math.cos(rad);
    const deltaLng =
      (simulatedDistance / (111320 * Math.cos((targetGps.lat * Math.PI) / 180))) *
      Math.sin(rad);

    return {
      lat: targetGps.lat + deltaLat,
      lng: targetGps.lng + deltaLng,
      heading: 35,
    };
  }, [targetGps, simulatedDistance]);

  // Stop Navigation Callbacks
  const setActiveTrailId = useCallback((trailId: string) => {
    setActiveTrailIdState(trailId);
    setCurrentStopIndexState(0);
    // Reset to far approach on new trail
    setSimulatedDistanceState(DEFAULT_SIM_DISTANCE);
  }, []);

  const setCurrentStopIndex = useCallback((index: number) => {
    setCurrentStopIndexState(index);
  }, []);

  const nextStop = useCallback((): boolean => {
    if (safeStopIndex < stops.length - 1) {
      setCurrentStopIndexState(safeStopIndex + 1);
      // Reset simulator distance for upcoming stop
      setSimulatedDistanceState(DEFAULT_SIM_DISTANCE);
      return true;
    }
    return false;
  }, [safeStopIndex, stops.length]);

  const prevStop = useCallback((): boolean => {
    if (safeStopIndex > 0) {
      setCurrentStopIndexState(safeStopIndex - 1);
      return true;
    }
    return false;
  }, [safeStopIndex]);

  const completeCurrentStop = useCallback(() => {
    // Marks completion and can trigger crossroads
    // Handled in tandem with CrossroadsModal
  }, []);

  // Quick Step Presets: Far 250m, Approaching 60m, Arrived 10m
  const quickStep = useCallback(
    (preset: 'far' | 'approaching' | 'arrived' | number) => {
      if (typeof preset === 'number') {
        setSimulatedDistanceState(Math.max(0, Math.round(preset)));
        return;
      }
      switch (preset) {
        case 'far':
          setSimulatedDistanceState(250);
          break;
        case 'approaching':
          setSimulatedDistanceState(60);
          break;
        case 'arrived':
          setSimulatedDistanceState(10);
          break;
      }
    },
    []
  );

  const setSimulatedDistance = useCallback((dist: number) => {
    setSimulatedDistanceState(Math.max(0, Math.round(dist)));
  }, []);

  // Live GPS Subscription Handler
  const startLiveTracking = useCallback(async () => {
    try {
      setGpsError(null);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsError('GPS permission denied. Reverting to Indoor Simulator.');
        setModeState('simulator');
        setIsLiveGpsActive(false);
        return;
      }

      setIsLiveGpsActive(true);

      // Get initial position
      const initial = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setUserLocation({
        lat: initial.coords.latitude,
        lng: initial.coords.longitude,
        altitude: initial.coords.altitude,
        accuracy: initial.coords.accuracy,
        heading: initial.coords.heading,
      });

      // Clear any prior subscription
      if (watchSubscriptionRef.current) {
        watchSubscriptionRef.current.remove();
      }

      // Continuous high-precision position stream
      watchSubscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 1,
          timeInterval: 1500,
        },
        (loc) => {
          setUserLocation({
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
            altitude: loc.coords.altitude,
            accuracy: loc.coords.accuracy,
            heading: loc.coords.heading,
          });
        }
      );
    } catch (err: any) {
      setGpsError(err?.message || 'Failed to acquire live GPS lock.');
      setIsLiveGpsActive(false);
    }
  }, []);

  const stopLiveTracking = useCallback(() => {
    if (watchSubscriptionRef.current) {
      watchSubscriptionRef.current.remove();
      watchSubscriptionRef.current = null;
    }
    setIsLiveGpsActive(false);
  }, []);

  const setMode = useCallback(
    (newMode: LocationMode) => {
      setModeState(newMode);
      if (newMode === 'live') {
        startLiveTracking();
      } else {
        stopLiveTracking();
      }
    },
    [startLiveTracking, stopLiveTracking]
  );

  const refreshLiveGps = useCallback(async () => {
    if (mode === 'live') {
      await startLiveTracking();
    }
  }, [mode, startLiveTracking]);

  // Clean up subscription on unmount
  useEffect(() => {
    return () => {
      if (watchSubscriptionRef.current) {
        watchSubscriptionRef.current.remove();
      }
    };
  }, []);

  // Compute Effective Location & Telemetry
  const effectiveUserLocation = mode === 'live' && userLocation ? userLocation : simulatedUserLocation;

  const distanceMeters = useMemo(() => {
    if (mode === 'simulator') {
      return simulatedDistance;
    }
    if (!effectiveUserLocation) {
      return simulatedDistance;
    }
    return calculateHaversineDistance(
      effectiveUserLocation.lat,
      effectiveUserLocation.lng,
      targetGps.lat,
      targetGps.lng
    );
  }, [mode, simulatedDistance, effectiveUserLocation, targetGps]);

  const bearingDegrees = useMemo(() => {
    if (!effectiveUserLocation) return 35;
    return calculateCompassBearing(
      effectiveUserLocation.lat,
      effectiveUserLocation.lng,
      targetGps.lat,
      targetGps.lng
    );
  }, [effectiveUserLocation, targetGps]);

  const proximity = useMemo(() => {
    return getProximityTier(distanceMeters);
  }, [distanceMeters]);

  const value: LocationSimulatorContextType = {
    activeTrailId,
    setActiveTrailId,
    currentStopIndex: safeStopIndex,
    setCurrentStopIndex,
    nextStop,
    prevStop,
    completeCurrentStop,

    activeTrail,
    activePerson,
    stops,
    currentStop,

    distanceMeters,
    bearingDegrees,
    proximity,
    userLocation: effectiveUserLocation,

    mode,
    setMode,
    simulatedDistance,
    setSimulatedDistance,
    quickStep,

    isLiveGpsActive,
    gpsError,
    refreshLiveGps,
  };

  return (
    <LocationSimulatorContext.Provider value={value}>
      {children}
    </LocationSimulatorContext.Provider>
  );
}

export function useLocationSimulator(): LocationSimulatorContextType {
  const context = useContext(LocationSimulatorContext);
  if (!context) {
    throw new Error(
      'useLocationSimulator must be used within a LocationSimulatorProvider'
    );
  }
  return context;
}
