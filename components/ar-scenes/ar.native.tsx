import React, { useState, useMemo, useRef, useEffect } from 'react';
import { resolveImageSource } from '@/src/core/graph/types';
import {
  Platform,
  StyleSheet,
  View,
  Text,
  Image,
  Pressable,
  PanResponder,
} from 'react-native';
import {
  ViroARSceneNavigator,
  ViroXRSceneNavigator,
  isQuest,
} from '@reactvision/react-viro';
import { Host, Button, Icon } from '@expo/ui';
import {
  buttonBorderShape,
  buttonStyle,
  labelStyle,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TraylzARScene from '@/components/ar-scenes/TraylzARScene';
import { resolveEventDiorama } from '@/components/ar-scenes/dioramas/registry';
import { useSettings } from '@/contexts/SettingsContext';
import { useLocationSimulator } from '@/src/core/spatial/LocationSimulatorContext';

const SETTINGS_ICON = Icon.select({
  ios: 'gearshape.fill',
  android: import('@expo/material-symbols/settings.xml'),
});

const TIME_WINDOW_LEVELS = [0, 0.45, 0.82];

export default function ARScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { occlusionEnabled, setOcclusionSupported, setOcclusionEnabled } =
    useSettings();
  const { activeTrail, activePerson, currentStop } = useLocationSimulator();

  const [timeWindowIndex, setTimeWindowIndex] = useState(0);
  const [gemCollected, setGemCollected] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const dioramaSpec = useMemo(
    () => resolveEventDiorama(currentStop?.event),
    [currentStop?.event]
  );

  const hasAnimatedDiorama = useMemo(
    () => Boolean(dioramaSpec?.props.some((p) => p.endPos || p.endRot)),
    [dioramaSpec]
  );

  // 3D Inspection State: 360° Rotation (X + Y), Pinch Scale, Hold-in-View & Flick Spin
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [scaleMultiplier, setScaleMultiplier] = useState(1);
  const [isHeld, setIsHeld] = useState(false);

  const rotationRef = useRef({ x: 0, y: 0 });
  const baseRotationRef = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  const baseScaleRef = useRef(1);
  const initialPinchDistRef = useRef<number | null>(null);
  const spinVelocityRef = useRef({ vx: 0, vy: 0 });
  const isHeldRef = useRef(false);

  useEffect(() => {
    rotationRef.current = { x: 0, y: 0 };
    baseRotationRef.current = { x: 0, y: 0 };
    scaleRef.current = 1;
    baseScaleRef.current = 1;
    spinVelocityRef.current = { vx: 0, vy: 0 };
    setRotation({ x: 0, y: 0 });
    setScaleMultiplier(1);
    setGemCollected(false);
  }, [currentStop?.event?.id]);

  useEffect(() => {
    let rafId: number;
    const tick = () => {
      if (!isHeldRef.current) {
        const { vx, vy } = spinVelocityRef.current;
        if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
          const nextY = rotationRef.current.y + vy;
          const nextX = Math.max(-85, Math.min(85, rotationRef.current.x + vx));
          rotationRef.current = { x: nextX, y: nextY };
          baseRotationRef.current = { x: nextX, y: nextY };
          setRotation({ x: nextX, y: nextY });

          spinVelocityRef.current = {
            vx: vx * 0.96,
            vy: vy * 0.985,
          };
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        isHeldRef.current = true;
        setIsHeld(true);
        spinVelocityRef.current = { vx: 0, vy: 0 };
        baseRotationRef.current = { ...rotationRef.current };
        baseScaleRef.current = scaleRef.current;

        const touches = evt.nativeEvent.touches;
        if (touches && touches.length >= 2) {
          const dx = touches[0].pageX - touches[1].pageX;
          const dy = touches[0].pageY - touches[1].pageY;
          initialPinchDistRef.current = Math.hypot(dx, dy);
        } else {
          initialPinchDistRef.current = null;
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        if (touches && touches.length >= 2) {
          const dx = touches[0].pageX - touches[1].pageX;
          const dy = touches[0].pageY - touches[1].pageY;
          const dist = Math.hypot(dx, dy);
          if (initialPinchDistRef.current === null) {
            initialPinchDistRef.current = dist;
          } else if (initialPinchDistRef.current > 0) {
            const ratio = dist / initialPinchDistRef.current;
            const nextScale = Math.min(
              Math.max(baseScaleRef.current * ratio, 0.45),
              4.2
            );
            scaleRef.current = nextScale;
            setScaleMultiplier(nextScale);
          }
          return;
        }

        const nextY = baseRotationRef.current.y + gestureState.dx * 0.85;
        const nextX = Math.max(
          -85,
          Math.min(85, baseRotationRef.current.x + gestureState.dy * 0.7)
        );
        rotationRef.current = { x: nextX, y: nextY };
        setRotation({ x: nextX, y: nextY });
      },
      onPanResponderRelease: (_, gestureState) => {
        isHeldRef.current = false;
        setIsHeld(false);
        baseRotationRef.current = { ...rotationRef.current };
        baseScaleRef.current = scaleRef.current;
        initialPinchDistRef.current = null;

        spinVelocityRef.current = {
          vx: gestureState.vy * 3.5,
          vy: gestureState.vx * 5.5,
        };
      },
      onPanResponderTerminate: () => {
        isHeldRef.current = false;
        setIsHeld(false);
        baseRotationRef.current = { ...rotationRef.current };
        baseScaleRef.current = scaleRef.current;
        initialPinchDistRef.current = null;
      },
    })
  ).current;

  const archivalImageUrl = useMemo(() => {
    const event = currentStop?.event;
    const place = currentStop?.place;
    return (
      event?.hero_image ||
      place?.hero_image_url ||
      activeTrail?.hero_image_url ||
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80'
    );
  }, [currentStop, activeTrail]);

  const resolvedWayfinderTheme = useMemo(() => {
    if (activeTrail?.wayfinder_theme) {
      return activeTrail.wayfinder_theme;
    }
    const cat = activeTrail?.category_id || '';
    if (cat.includes('literature')) return 'folklore_wisp';
    if (cat.includes('music')) return 'fairy_dust';
    return 'sleek_beacon';
  }, [activeTrail]);

  const resolved3DModel = useMemo(() => {
    return currentStop?.event?.ar_assets?.tier_3d_glb || null;
  }, [currentStop]);

  const viroAppProps = useMemo(
    () => ({
      wayfinderTheme: resolvedWayfinderTheme,
      dioramaSpec,
      replayNonce,
      tier3dGlb: resolved3DModel,
      rotationX: rotation.x,
      rotationY: rotation.y,
      scaleMultiplier,
      isHeld,
      isHiddenGem: Boolean(currentStop?.event?.is_hidden_gem),
      gemCollected,
      onCollectGem: () => setGemCollected(true),
    }),
    [
      resolvedWayfinderTheme,
      dioramaSpec,
      replayNonce,
      resolved3DModel,
      rotation,
      scaleMultiplier,
      isHeld,
      currentStop,
      gemCollected,
    ]
  );

  const handleNavigatorRef = (
    navigator: InstanceType<typeof ViroARSceneNavigator> | null
  ) => {
    if (navigator?.arSceneNavigator?.isDepthOcclusionSupported) {
      navigator.arSceneNavigator.isDepthOcclusionSupported().then((result) => {
        setOcclusionSupported(result.supported);
        if (!result.supported) {
          setOcclusionEnabled(false);
        }
      });
    }
  };

  const cycleTimeWindow = () => {
    setTimeWindowIndex((prev) => (prev + 1) % TIME_WINDOW_LEVELS.length);
  };

  const currentOpacity = TIME_WINDOW_LEVELS[timeWindowIndex];
  const timeWindowLabel =
    timeWindowIndex === 0
      ? 'TIME WINDOW: OFF'
      : timeWindowIndex === 1
      ? 'TIME WINDOW: 45%'
      : 'TIME WINDOW: 82%';

  const rawQuote = (
    currentStop?.event?.quote ||
    currentStop?.event?.hook_line ||
    'Look closely—living cultural history is anchored right before you.'
  ).replace(/^[“"']+/, '');

  const quoteText = /[”"]/.test(rawQuote) ? `“${rawQuote}` : rawQuote;

  if (isQuest) {
    return (
      <ViroXRSceneNavigator
        initialScene={{ scene: TraylzARScene as any }}
        viroAppProps={viroAppProps}
        hdrEnabled={false}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ViroARSceneNavigator
        key={`${currentStop?.event?.id || 'ar-scene'}-${resolvedWayfinderTheme}`}
        ref={handleNavigatorRef}
        initialScene={{ scene: TraylzARScene as any }}
        viroAppProps={viroAppProps}
        style={styles.arNavigator}
        occlusionMode={occlusionEnabled ? 'depthBased' : 'disabled'}
      />

      <View style={styles.gestureLayer} {...panResponder.panHandlers} />

      {currentOpacity > 0 && (
        <View
          style={[styles.timeWindowFrame, { opacity: currentOpacity }]}
          pointerEvents="none"
        >
          <Image
            source={resolveImageSource(archivalImageUrl)}
            style={styles.timeWindowImage}
            resizeMode="cover"
          />
        </View>
      )}

      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top + (Platform.OS === 'ios' ? 6 : 12) },
        ]}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Exit AR Mode"
        >
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>

        <View style={styles.centerBadge}>
          <Text style={styles.centerFigureText} numberOfLines={1}>
            {activePerson?.name.toUpperCase() || 'AR LENS'}
          </Text>
          <Text style={styles.centerLandmarkText} numberOfLines={1}>
            {currentStop?.place?.name || 'Spatial View'}
          </Text>
        </View>

        <Host matchContents style={styles.settingsButton}>
          <Button
            modifiers={
              Platform.OS === 'ios'
                ? [
                    buttonStyle('glass'),
                    buttonBorderShape('circle'),
                    labelStyle('iconOnly'),
                  ]
                : undefined
            }
            onPress={() => router.push('/settings')}
          >
            <Icon name={SETTINGS_ICON} size={24} />
          </Button>
        </Host>
      </View>

      <View
        style={[styles.bottomHud, { paddingBottom: insets.bottom + 16 }]}
        pointerEvents="box-none"
      >
        {currentStop?.event?.is_hidden_gem && (
          <Pressable
            onPress={() => setGemCollected(true)}
            style={[
              styles.gemBanner,
              gemCollected && styles.gemBannerCollected,
            ]}
          >
            <Text
              style={[
                styles.gemBannerText,
                gemCollected && styles.gemBannerTextCollected,
              ]}
            >
              {gemCollected
                ? '★ HIDDEN GEM UNLOCKED'
                : '★ HIDDEN GEM IN VIEW — TAP GOLD ORB'}
            </Text>
          </Pressable>
        )}

        <View style={styles.spatialPlaque}>
          <View style={styles.plaqueHeaderRow}>
            <Text style={styles.plaqueKicker}>
              {isHeld ? '● LOCKED IN VIEW' : 'ON-SITE ARCHIVE'}
            </Text>
            <Text style={styles.gestureHint}>FLICK TO SPIN • PINCH • HOLD</Text>
          </View>
          <Text style={styles.plaqueTitle}>
            {currentStop?.place?.name?.toUpperCase() || 'LANDMARK'}
          </Text>
          <Text style={styles.plaqueSubtitle}>
            {currentStop?.event?.title}
          </Text>
          <Text style={styles.plaqueQuote} numberOfLines={3}>
            {quoteText}
          </Text>
        </View>

        <View style={styles.controlsRow}>
          {hasAnimatedDiorama && (
            <Pressable
              onPress={() => setReplayNonce((n) => n + 1)}
              style={({ pressed }) => [
                styles.glassPillButton,
                styles.glassPillButtonActive,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text style={[styles.glassPillText, styles.glassPillTextActive]}>
                ↻ REPLAY SCENE
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={cycleTimeWindow}
            style={({ pressed }) => [
              styles.glassPillButton,
              currentOpacity > 0 && styles.glassPillButtonActive,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Text
              style={[
                styles.glassPillText,
                currentOpacity > 0 && styles.glassPillTextActive,
              ]}
            >
              {timeWindowLabel}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0C',
  },
  arNavigator: {
    flex: 1,
  },
  gestureLayer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.01)',
    zIndex: 3,
  },
  timeWindowFrame: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
  },
  timeWindowImage: {
    width: '100%',
    height: '100%',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(10, 10, 12, 0.65)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.65,
  },
  backChevron: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '400',
    marginTop: -2,
  },
  centerBadge: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
    backgroundColor: 'rgba(10, 10, 12, 0.58)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  centerFigureText: {
    color: '#38E8E1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  centerLandmarkText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 1,
  },
  settingsButton: {
    zIndex: 10,
  },
  bottomHud: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 10,
    zIndex: 10,
  },
  gemBanner: {
    backgroundColor: 'rgba(251, 191, 36, 0.18)',
    borderWidth: 1,
    borderColor: '#FBBF24',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  gemBannerCollected: {
    backgroundColor: '#FBBF24',
  },
  gemBannerText: {
    color: '#FBBF24',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  gemBannerTextCollected: {
    color: '#0A0A0C',
  },
  spatialPlaque: {
    width: '100%',
    backgroundColor: 'rgba(10, 12, 18, 0.76)',
    borderRadius: 20,
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    paddingHorizontal: 18,
    paddingVertical: 15,
    gap: 4,
  },
  plaqueHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  plaqueKicker: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 2,
  },
  gestureHint: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  plaqueTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  plaqueSubtitle: {
    color: '#C6CDD8',
    fontSize: 12.5,
    fontWeight: '600',
  },
  plaqueQuote: {
    color: '#38E8E1',
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 19,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  glassPillButton: {
    backgroundColor: 'rgba(10, 10, 12, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 24,
  },
  glassPillButtonActive: {
    borderColor: '#38E8E1',
    backgroundColor: 'rgba(56, 232, 225, 0.18)',
  },
  glassPillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  glassPillTextActive: {
    color: '#38E8E1',
  },
});