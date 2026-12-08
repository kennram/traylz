import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import TrailRouteMap from '@/src/components/TrailRouteMap';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useLocationSimulator } from '@/src/core/spatial/LocationSimulatorContext';
import { getCrossroadsConnections } from '@/src/core/graph/graphEngine';
import { MediaSource, resolveImageSource } from '@/src/core/graph/types';
import CrossroadsModal from '@/src/components/CrossroadsModal';

const SAMPLE_AMBIENT_AUDIO =
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

function getCardinalDirection(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(normalized / 45) % 8;
  return directions[index];
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function ActiveTrailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const simulator = useLocationSimulator() as any;
  const {
    activeTrail,
    activePerson,
    stops,
    currentStop,
    currentStopIndex,
    distanceMeters,
    bearingDegrees,
    proximity,
    mode,
    setMode,
    simulatedDistance,
    setSimulatedDistance,
    quickStep,
    nextStop,
    setActiveTrailId,
    userLocation,
    isLiveGpsActive,
    gpsError,
    refreshLiveGps,
  } = simulator;

  // Simulator Drawer, Crossroads Modal & Story/Map View Mode
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [isCrossroadsOpen, setIsCrossroadsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'story' | 'map'>('story');

  // Audio & Captions State (Captions collapsed by default so photography shines)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const [isCaptionsOpen, setIsCaptionsOpen] = useState(false);

  const audioSourceUri = useMemo(() => {
    const customTrack = currentStop?.event?.narration_tracks?.default;
    return customTrack && customTrack.startsWith('http')
      ? customTrack
      : SAMPLE_AMBIENT_AUDIO;
  }, [currentStop]);

  const player = useAudioPlayer({ uri: audioSourceUri });

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      if (isPlaying) {
        player.play();
      } else {
        player.pause();
      }
    } catch {}
  }, [isPlaying, player]);

  const arrivalChime = useAudioPlayer({
    uri: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
  });
  const [arrivalToast, setArrivalToast] = useState<string | null>(null);
  const prevProximityRef = React.useRef(proximity);

  useEffect(() => {
    if (prevProximityRef.current !== 'arrived' && proximity === 'arrived') {
      try {
        arrivalChime.seekTo(0);
        arrivalChime.play();
      } catch {}
      setArrivalToast(
        `✦ YOU’VE ARRIVED AT ${currentStop?.place?.name?.toUpperCase() || 'LANDMARK'}`
      );
      const timer = setTimeout(() => setArrivalToast(null), 5000);
      return () => clearTimeout(timer);
    }
    prevProximityRef.current = proximity;
  }, [proximity, currentStop, arrivalChime]);

  const storyContent = useMemo(() => {
    const event = currentStop?.event;
    const place = currentStop?.place;
    const storyCardBlock = event?.content_blocks?.find(
      (b: any) => b.type === 'story_card'
    ) as any;

    const heroImage: MediaSource =
      event?.hero_image ||
      storyCardBlock?.image_url ||
      place?.hero_image_url ||
      activeTrail?.hero_image_url ||
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80';

    const walkingHook: string =
      event?.walking_hook ||
      event?.hook_line ||
      `Make your way toward ${place?.name || 'the landmark'}—a story waiting just ahead.`;

    const fullStoryBody: string =
      event?.story_body ||
      event?.script_text ||
      storyCardBlock?.body_text ||
      `Step into ${place?.name}, where living cultural history unfolded.`;

    const pullQuote = event?.quote || null;

    if (proximity === 'far') {
      return {
        totalDuration: 35,
        narrationScript: walkingHook,
        heroImage,
        fullStoryBody,
        pullQuote,
      };
    }

    if (proximity === 'approaching') {
      return {
        totalDuration: 55,
        narrationScript:
          event?.script_outline ||
          `${walkingHook} Look ahead—you are just moments away.`,
        heroImage,
        fullStoryBody,
        pullQuote,
      };
    }

    return {
      totalDuration: 120,
      narrationScript: fullStoryBody,
      heroImage,
      fullStoryBody,
      pullQuote,
    };
  }, [proximity, currentStop, activeTrail]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setPlaybackSeconds((prev) => {
          if (prev >= storyContent.totalDuration) {
            setIsPlaying(false);
            try {
              player.seekTo(0);
            } catch {}
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, storyContent.totalDuration, player]);

  const [prevStopIndex, setPrevStopIndex] = useState(currentStopIndex);
  if (currentStopIndex !== prevStopIndex) {
    setPrevStopIndex(currentStopIndex);
    setIsPlaying(false);
    setPlaybackSeconds(0);
  }

  const sentences = useMemo<string[]>(() => {
    const raw = String(storyContent.narrationScript || '');
    const parts = raw.match(/[^.!?]+[.!?]+/g) || [raw];
    return parts.map((s: string) => s.trim()).filter(Boolean);
  }, [storyContent.narrationScript]);

  const activeSentenceIndex = useMemo(() => {
    if (sentences.length <= 1) return 0;
    const progressRatio = Math.min(
      0.99,
      playbackSeconds / Math.max(1, storyContent.totalDuration)
    );
    return Math.floor(progressRatio * sentences.length);
  }, [sentences, playbackSeconds, storyContent.totalDuration]);

  const crossroadsConnections = useMemo(() => {
    const eventId = currentStop?.event?.id || '';
    const placeId = currentStop?.place?.id || '';
    const results = getCrossroadsConnections(eventId, { limit: 2 });
    if (results.length > 0) return results;
    return getCrossroadsConnections(placeId, { limit: 2 });
  }, [currentStop]);

  const isLastStop = currentStopIndex >= stops.length - 1;

  const handleBack = () => {
    if (viewMode === 'map') {
      setViewMode('story');
      return;
    }
    setIsPlaying(false);
    if (activeTrail?.id) {
      router.push(`/dossier/${activeTrail.id}` as any);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/(tabs)' as any);
    }
  };

  const handleOpenInAppMap = () => {
    setIsPlaying(false);
    setViewMode('map');
  };

  const handleSelectStopAndOpenStory = (targetIndex?: number) => {
    if (
      typeof targetIndex === 'number' &&
      targetIndex >= 0 &&
      targetIndex < stops.length &&
      targetIndex !== currentStopIndex
    ) {
      if (typeof simulator.setCurrentStopIndex === 'function') {
        simulator.setCurrentStopIndex(targetIndex);
      } else if (typeof simulator.goToStop === 'function') {
        simulator.goToStop(targetIndex);
      } else if (targetIndex > currentStopIndex) {
        for (let i = currentStopIndex; i < targetIndex; i++) {
          nextStop();
        }
      }
    }
    setViewMode('story');
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleResetAudio = () => {
    setIsPlaying(false);
    setPlaybackSeconds(0);
    try {
      player.pause();
      player.seekTo(0);
    } catch {}
  };

  const handleCompleteStop = () => {
    setIsPlaying(false);
    setIsCrossroadsOpen(true);
  };

  const handlePivotTrail = (targetTrailId: string) => {
    setIsCrossroadsOpen(false);
    setActiveTrailId(targetTrailId);
    handleResetAudio();
  };

  const handleContinueCurrentTrail = () => {
    setIsCrossroadsOpen(false);
    if (!isLastStop) {
      nextStop();
      handleResetAudio();
    }
  };

  const handleSliderTouch = (event: any) => {
    const { locationX } = event.nativeEvent;
    const trackWidth = Math.min(screenWidth - 72, 360);
    const clampedX = Math.max(0, Math.min(locationX, trackWidth));
    const fraction = clampedX / trackWidth;
    setSimulatedDistance(Math.round(fraction * 300));
  };

  const cardinal = getCardinalDirection(bearingDegrees);
  const audioProgressPercent = Math.min(
    100,
    (playbackSeconds / Math.max(1, storyContent.totalDuration)) * 100
  );

  // Full-bleed cinematic hero stage (68% of viewport height)
  const heroStageHeight = Math.min(
    Math.max(Math.round(screenHeight * 0.68), 500),
    660
  );

  const heroImageSource = resolveImageSource(storyContent.heroImage);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Floating Minimal Top Bar */}
      <View
        style={[
          styles.floatingTopBar,
          { paddingTop: insets.top + (Platform.OS === 'ios' ? 6 : 10) },
        ]}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={viewMode === 'map' ? 'Return to Story' : 'Back'}
        >
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>

        <Text style={styles.headerFigureTitle} numberOfLines={1}>
          {activePerson?.name.toUpperCase()}
        </Text>

        <View style={styles.topRightCluster}>
          {/* Always-Accessible Segmented Story / Map Switcher */}
          <View style={styles.segmentedSwitcher}>
            <Pressable
              onPress={() => setViewMode('story')}
              style={[
                styles.segmentButton,
                viewMode === 'story' && styles.segmentButtonActive,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Switch to Story View"
            >
              <Text
                style={[
                  styles.segmentText,
                  viewMode === 'story' && styles.segmentTextActive,
                ]}
              >
                📖 STORY
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setViewMode('map')}
              style={[
                styles.segmentButton,
                viewMode === 'map' && styles.segmentButtonActive,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Switch to Discovery Map"
            >
              <Text
                style={[
                  styles.segmentText,
                  viewMode === 'map' && styles.segmentTextActive,
                ]}
              >
                🗺 MAP
              </Text>
            </Pressable>
          </View>

          {viewMode === 'story' && (
            <View
              style={[
                styles.statusPill,
                proximity === 'approaching' && styles.statusPillApproaching,
                proximity === 'arrived' && styles.statusPillArrived,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  proximity === 'arrived' && styles.statusPillTextArrived,
                ]}
              >
                {proximity === 'far' && 'EN ROUTE'}
                {proximity === 'approaching' && 'JUST AHEAD'}
                {proximity === 'arrived' && 'ON SITE'}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Arrival Notification Toast */}
      {arrivalToast && (
        <View
          style={[
            styles.arrivalToastBanner,
            { top: insets.top + 54 },
          ]}
        >
          <Text style={styles.arrivalToastText}>{arrivalToast}</Text>
        </View>
      )}

      {viewMode === 'map' ? (
        <TrailRouteMap
          trailId={activeTrail?.id}
          stops={stops}
          currentStopIndex={currentStopIndex}
          userLocation={userLocation}
          proximity={proximity}
          isLiveGpsActive={mode === 'live' && isLiveGpsActive}
          onEnableLiveGps={() => setMode('live')}
          onEnterAR={() => router.push('/ar')}
          onSwitchToStory={handleSelectStopAndOpenStory}
        />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 110 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* FULL-BLEED CINEMATIC HERO PHOTO + FLOATING GLASS HUD */}
          <View style={[styles.heroStage, { height: heroStageHeight }]}>
            <Image
              source={heroImageSource}
              style={styles.heroImage}
              resizeMode="cover"
            />

            {/* Subtle top vignette for header contrast */}
            <View style={styles.topScrim} pointerEvents="none" />

            {/* Smooth bottom fade into #0A0A0C */}
            <View style={styles.bottomFade} pointerEvents="none">
              <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.0)' }]} />
              <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.25)' }]} />
              <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.65)' }]} />
              <View style={[styles.fadeBand, { backgroundColor: '#0A0A0C' }]} />
            </View>

            {/* Floating Glassmorphic HUD Panel Over Lower Photograph */}
            <View style={styles.glassHudPanel}>
              {/* Compact Chapter & Compass Pill (While En Route) */}
              {proximity !== 'arrived' && (
                <View style={styles.telemetryPill}>
                  <View style={styles.telemetryDot} />
                  <Text style={styles.telemetryDistance}>
                    CH. {currentStopIndex + 1}/{stops.length} • {distanceMeters}M
                  </Text>
                  <Text style={styles.telemetrySeparator}>•</Text>
                  <Text style={styles.telemetryBearing}>
                    {String(bearingDegrees).padStart(3, '0')}° {cardinal}
                  </Text>
                </View>
              )}

              {/* Landmark Title & Address */}
              <Text style={styles.landmarkName} numberOfLines={2}>
                {currentStop?.place?.name?.toUpperCase() || 'WAYPOINT'}
              </Text>

              {currentStop?.place?.address && (
                <Text style={styles.addressLine} numberOfLines={1}>
                  {currentStop.place.address}
                </Text>
              )}

              {/* STATE-AWARE HERO CTA:
                  - Walking (en route / just ahead): Explore trail map & curiosities
                  - Arrived (< 30m): Enter AR Mode on site */}
              {proximity !== 'arrived' ? (
                <Pressable
                  onPress={handleOpenInAppMap}
                  style={({ pressed }) => [
                    styles.enterArHeroButton,
                    pressed && styles.enterArHeroButtonPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Explore discovery map and route"
                >
                  <Text style={styles.enterArGlyph}>⌖</Text>
                  <Text style={styles.enterArTitle}>EXPLORE TRAIL MAP</Text>
                  <Text style={styles.enterArChevron}>→</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => router.push('/ar')}
                  style={({ pressed }) => [
                    styles.enterArHeroButton,
                    pressed && styles.enterArHeroButtonPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Enter AR Mode"
                >
                  <Text style={styles.enterArGlyph}>❖</Text>
                  <Text style={styles.enterArTitle}>ENTER AR MODE</Text>
                  <Text style={styles.enterArChevron}>→</Text>
                </Pressable>
              )}

              {/* Minimal Audio Strip */}
              <View style={styles.audioStrip}>
                <View style={styles.scrubberRow}>
                  <View style={styles.scrubberTrack}>
                    <View
                      style={[
                        styles.scrubberFill,
                        { width: `${audioProgressPercent}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.audioDurationText}>
                    {formatTime(playbackSeconds)} /{' '}
                    {formatTime(storyContent.totalDuration)}
                  </Text>
                </View>

                <View style={styles.audioControlsRow}>
                  <Pressable
                    onPress={handleTogglePlay}
                    style={({ pressed }) => [
                      styles.listenButton,
                      pressed && styles.listenButtonPressed,
                    ]}
                  >
                    <Text style={styles.listenGlyph}>
                      {isPlaying ? '❚❚' : '►'}
                    </Text>
                    <Text style={styles.listenLabel}>
                      {isPlaying ? 'PAUSE' : 'LISTEN TO STORY'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleResetAudio}
                    style={styles.iconControlButton}
                  >
                    <Text style={styles.iconControlGlyph}>↺</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setIsCaptionsOpen(!isCaptionsOpen)}
                    style={[
                      styles.iconControlButton,
                      isCaptionsOpen && styles.iconControlButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.ccText,
                        isCaptionsOpen && styles.ccTextActive,
                      ]}
                    >
                      CC
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>

          {/* BELOW THE FOLD: CLEAN EDITORIAL PROSE (ZERO BOXES) */}
          <View style={styles.belowFoldColumn}>
            {/* Optional Read-Along Transcript When CC Toggled On */}
            {isCaptionsOpen && proximity !== 'arrived' && (
              <View style={styles.transcriptArea}>
                {sentences.map((sentence, idx) => (
                  <Text
                    key={idx}
                    style={[
                      styles.transcriptText,
                      isPlaying &&
                        idx === activeSentenceIndex &&
                        styles.transcriptTextActive,
                    ]}
                  >
                    {sentence}{' '}
                  </Text>
                ))}
              </View>
            )}

            {/* Arrived: Full Editorial Story & Quote */}
            {proximity === 'arrived' && (
              <View style={styles.storySection}>
                <Text style={styles.storyHeading}>
                  {currentStop?.event?.title}
                </Text>

                {String(storyContent.fullStoryBody || '')
                  .split('\n\n')
                  .map((paragraph: string, idx: number) => (
                    <Text key={idx} style={styles.storyParagraph}>
                      {paragraph.trim()}
                    </Text>
                  ))}

                {storyContent.pullQuote && (
                  <View style={styles.quoteBlock}>
                    <Text style={styles.quoteText}>
                      “{storyContent.pullQuote}”
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Reveal Next Waypoint Only After Arriving at the Landmark */}
            {proximity === 'arrived' && (
              <Pressable
                onPress={handleCompleteStop}
                style={({ pressed }) => [
                  styles.nextWaypointButton,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={styles.nextWaypointText}>
                  {isLastStop ? 'COMPLETE TRAIL →' : 'NEXT CHAPTER →'}
                </Text>
              </Pressable>
            )}

            {/* Compact Simulator Drawer for Desk Testing */}
            <View style={styles.drawerSection}>
              <Pressable
                onPress={() => setIsDrawerOpen(!isDrawerOpen)}
                style={styles.drawerToggleHeader}
              >
                <View style={styles.drawerHeaderLeft}>
                  <View
                    style={[
                      styles.drawerIndicatorDot,
                      mode === 'live' && styles.drawerIndicatorDotLive,
                    ]}
                  />
                  <Text style={styles.drawerHeaderTitle}>
                    {mode === 'simulator'
                      ? `INDOOR SIMULATOR (${simulatedDistance}M)`
                      : 'LIVE GPS'}
                  </Text>
                </View>
                <Text style={styles.drawerChevron}>
                  {isDrawerOpen ? '▴' : '▾'}
                </Text>
              </Pressable>

              {isDrawerOpen && (
                <View style={styles.drawerBody}>
                  <View style={styles.modeTabsRow}>
                    <Pressable
                      onPress={() => setMode('simulator')}
                      style={[
                        styles.modeTab,
                        mode === 'simulator' && styles.modeTabActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.modeTabText,
                          mode === 'simulator' && styles.modeTabTextActive,
                        ]}
                      >
                        Desk Simulator
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setMode('live')}
                      style={[
                        styles.modeTab,
                        mode === 'live' && styles.modeTabActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.modeTabText,
                          mode === 'live' && styles.modeTabTextActive,
                        ]}
                      >
                        Live GPS
                      </Text>
                    </Pressable>
                  </View>

                  {mode === 'simulator' ? (
                    <View style={styles.simulatorControls}>
                      <Pressable
                        onPress={handleSliderTouch}
                        style={styles.sliderTrackContainer}
                      >
                        <View style={styles.sliderTrack}>
                          <View
                            style={[
                              styles.sliderFill,
                              {
                                width: `${Math.min(
                                  100,
                                  (simulatedDistance / 300) * 100
                                )}%`,
                              },
                            ]}
                          />
                        </View>
                      </Pressable>

                      <View style={styles.quickStepRow}>
                        <Pressable
                          onPress={() => quickStep('far')}
                          style={[
                            styles.quickStepButton,
                            simulatedDistance === 250 &&
                              styles.quickStepButtonActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.quickStepText,
                              simulatedDistance === 250 &&
                                styles.quickStepTextActive,
                            ]}
                          >
                            250m
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => quickStep('approaching')}
                          style={[
                            styles.quickStepButton,
                            simulatedDistance === 60 &&
                              styles.quickStepButtonActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.quickStepText,
                              simulatedDistance === 60 &&
                                styles.quickStepTextActive,
                            ]}
                          >
                            60m
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => quickStep('arrived')}
                          style={[
                            styles.quickStepButton,
                            simulatedDistance === 10 &&
                              styles.quickStepButtonActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.quickStepText,
                              simulatedDistance === 10 &&
                                styles.quickStepTextActive,
                            ]}
                          >
                            Arrived 10m
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.liveGpsControls}>
                      {gpsError ? (
                        <View style={styles.gpsErrorBanner}>
                          <Text style={styles.gpsErrorText}>{gpsError}</Text>
                          <Pressable
                            onPress={refreshLiveGps}
                            style={styles.gpsRetryButton}
                          >
                            <Text style={styles.gpsRetryText}>RETRY GPS</Text>
                          </Pressable>
                        </View>
                      ) : (
                        <Text style={styles.liveTelemetryValue}>
                          {isLiveGpsActive && userLocation
                            ? `GPS Locked • ${userLocation.lat.toFixed(5)}°N, ${userLocation.lng.toFixed(5)}°W`
                            : 'Acquiring GPS signal...'}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      )}

      <CrossroadsModal
        visible={isCrossroadsOpen}
        connections={crossroadsConnections}
        currentTrailId={activeTrail?.id}
        currentTrailTitle={activeTrail?.title}
        isLastStop={isLastStop}
        onPivotTrail={handlePivotTrail}
        onContinueCurrentTrail={handleContinueCurrentTrail}
        onClose={() => setIsCrossroadsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0C',
  },
  floatingTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 25,
  },
  arrivalToastBanner: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 30,
    backgroundColor: '#38E8E1',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 14,
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },
  arrivalToastText: {
    color: '#0A0A0C',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(10, 10, 12, 0.55)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.65,
  },
  backChevron: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '400',
    marginTop: -2,
  },
  headerFigureTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'left',
    marginLeft: 10,
    marginRight: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  topRightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  segmentedSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 12, 18, 0.85)',
    borderRadius: 18,
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    padding: 2,
  },
  segmentButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 15,
  },
  segmentButtonActive: {
    backgroundColor: '#38E8E1',
  },
  segmentText: {
    color: '#CBD5E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  segmentTextActive: {
    color: '#0A0A0C',
    fontWeight: '900',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: 'rgba(10, 10, 12, 0.65)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  statusPillApproaching: {
    borderColor: '#38E8E1',
    backgroundColor: 'rgba(56, 232, 225, 0.18)',
  },
  statusPillArrived: {
    backgroundColor: '#38E8E1',
    borderColor: '#38E8E1',
  },
  statusPillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  statusPillTextArrived: {
    color: '#0A0A0C',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 0,
  },
  heroStage: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#12141C',
    justifyContent: 'flex-end',
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    backgroundColor: 'rgba(10, 10, 12, 0.36)',
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  fadeBand: {
    flex: 1,
  },
  glassHudPanel: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    backgroundColor: 'rgba(10, 12, 18, 0.72)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 12,
  },
  telemetryPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 232, 225, 0.12)',
    borderWidth: 0.75,
    borderColor: 'rgba(56, 232, 225, 0.4)',
  },
  telemetryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38E8E1',
  },
  telemetryDistance: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  telemetrySeparator: {
    color: '#38E8E1',
    fontSize: 10,
  },
  telemetryBearing: {
    color: '#38E8E1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  landmarkName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
    lineHeight: 29,
  },
  addressLine: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: -4,
  },
  enterArHeroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#38E8E1',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginTop: 2,
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  enterArHeroButtonPressed: {
    opacity: 0.88,
  },
  enterArGlyph: {
    color: '#0A0A0C',
    fontSize: 20,
    fontWeight: '900',
  },
  enterArTitle: {
    color: '#0A0A0C',
    fontSize: 14.5,
    fontWeight: '900',
    letterSpacing: 2.2,
  },
  enterArChevron: {
    color: '#0A0A0C',
    fontSize: 18,
    fontWeight: '800',
  },
  audioStrip: {
    gap: 10,
    marginTop: 2,
  },
  scrubberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scrubberTrack: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  scrubberFill: {
    height: '100%',
    backgroundColor: '#38E8E1',
  },
  audioDurationText: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 10,
    fontWeight: '700',
  },
  audioControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listenButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    borderRadius: 12,
    paddingVertical: 11,
    gap: 8,
  },
  listenButtonPressed: {
    backgroundColor: 'rgba(56, 232, 225, 0.18)',
  },
  listenGlyph: {
    color: '#38E8E1',
    fontSize: 13,
    fontWeight: '900',
  },
  listenLabel: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 2,
  },
  iconControlButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconControlButtonActive: {
    borderColor: '#38E8E1',
    backgroundColor: 'rgba(56, 232, 225, 0.15)',
  },
  iconControlGlyph: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  ccText: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 11,
    fontWeight: '800',
  },
  ccTextActive: {
    color: '#38E8E1',
  },
  belowFoldColumn: {
    paddingHorizontal: 22,
    paddingTop: 14,
    gap: 20,
  },
  transcriptArea: {
    paddingTop: 4,
  },
  transcriptText: {
    color: 'rgba(255, 255, 255, 0.62)',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 4,
  },
  transcriptTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  storySection: {
    gap: 14,
    paddingTop: 4,
  },
  storyHeading: {
    color: '#38E8E1',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  storyParagraph: {
    color: 'rgba(255, 255, 255, 0.86)',
    fontSize: 15.5,
    lineHeight: 24,
  },
  quoteBlock: {
    marginTop: 6,
    paddingLeft: 14,
    borderLeftWidth: 2,
    borderLeftColor: '#38E8E1',
  },
  quoteText: {
    color: '#38E8E1',
    fontSize: 14.5,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  nextWaypointButton: {
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 24,
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  nextWaypointText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  drawerSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  drawerToggleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  drawerHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  drawerIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38E8E1',
  },
  drawerIndicatorDotLive: {
    backgroundColor: '#10B981',
  },
  drawerHeaderTitle: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  drawerChevron: {
    color: '#38E8E1',
    fontSize: 13,
    fontWeight: '800',
  },
  drawerBody: {
    padding: 14,
    borderTopWidth: 0.75,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  modeTabsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 8,
    padding: 3,
    marginBottom: 14,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 6,
  },
  modeTabActive: {
    backgroundColor: 'rgba(56, 232, 225, 0.15)',
    borderWidth: 0.75,
    borderColor: '#38E8E1',
  },
  modeTabText: {
    color: '#8E95A5',
    fontSize: 10.5,
    fontWeight: '700',
  },
  modeTabTextActive: {
    color: '#38E8E1',
    fontWeight: '800',
  },
  simulatorControls: {
    gap: 10,
  },
  sliderTrackContainer: {
    paddingVertical: 6,
  },
  sliderTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#38E8E1',
    borderRadius: 3,
  },
  quickStepRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickStepButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 6,
    paddingVertical: 9,
    alignItems: 'center',
  },
  quickStepButtonActive: {
    backgroundColor: 'rgba(56, 232, 225, 0.18)',
    borderColor: '#38E8E1',
  },
  quickStepText: {
    color: '#8E95A5',
    fontSize: 10.5,
    fontWeight: '700',
  },
  quickStepTextActive: {
    color: '#38E8E1',
    fontWeight: '800',
  },
  liveGpsControls: {
    paddingVertical: 4,
  },
  gpsErrorBanner: {
    gap: 8,
  },
  gpsErrorText: {
    color: '#F87171',
    fontSize: 11,
  },
  gpsRetryButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  gpsRetryText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  liveTelemetryValue: {
    color: '#38E8E1',
    fontSize: 11.5,
    fontWeight: '700',
  },
});