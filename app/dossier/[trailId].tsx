import React, { useState } from 'react';
import { resolveImageSource } from '@/src/core/graph/types';
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Animated,
  Platform,
  useWindowDimensions,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CATEGORIES } from '@/src/core/graph/cities/dublinSeedGraph';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  TRAILS,
  PEOPLE,
  PLACES,
  EVENTS,
  getTrailCity,
} from '@/src/core/graph/graphEngine';
import { useFavoritesStore } from '@/src/core/store/favoritesStore';
import { useLocationSimulator } from '@/src/core/spatial/LocationSimulatorContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function TrailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { trailId } = useLocalSearchParams<{ trailId: string }>();

  // Resolve Trail & Person across all cities
  const trail = TRAILS.find((t) => t.id === trailId) || TRAILS[0];
  const person =
    PEOPLE.find((p) => p.id === trail.featured_person_id) || PEOPLE[0];
  const trailCity = getTrailCity(trail);
  const category = CATEGORIES.find((c) => c.id === trail.category_id);
  const categoryHeaderTitle = category?.title.toUpperCase() || 'TRAIL';

  // Resolve Stops
  const stopsData = trail.stops.map((stopRef) => {
    const event = EVENTS.find((e) => e.id === stopRef.event_id);
    const place = event ? PLACES.find((p) => p.id === event.place_id) : undefined;
    return {
      sequence: stopRef.sequence_order,
      duration: stopRef.estimated_stop_duration_min,
      event,
      place,
    };
  });

  // Favorites Store & Location Simulator
  const { isFavorite, toggleFavorite, setActiveTrail } = useFavoritesStore();
  const { setActiveTrailId } = useLocationSimulator();
  const favorited = isFavorite(trail.id);

  // Toast / Feedback State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastAnim] = useState(() => new Animated.Value(0));

  // Collapsible Stops Accordion (Hidden by default)
  const [isStopsOpen, setIsStopsOpen] = useState(false);

  // Trailer Modal State
  const [isTrailerVisible, setIsTrailerVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const handleFavoritePress = () => {
    const nowAdded = toggleFavorite(trail.id);
    const msg = nowAdded ? 'ADDED TO FAVOURITES' : 'REMOVED FROM FAVOURITES';
    setToastMessage(msg);

    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setToastMessage(null);
    });
  };

  const handleStartTrail = () => {
    setActiveTrail(trail.id);
    setActiveTrailId(trail.id);
    router.push('/(tabs)/active');
  };

  const handleToggleStops = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsStopsOpen((prev) => !prev);
  };

  // Render Concise Description with Cyan-Highlighted Works
  const renderBioWithHighlightedWorks = () => {
    switch (person.id) {
      case 'person_joyce':
        return (
          <Text style={styles.bioText}>
            James Augustine Aloysius Joyce (1882–1941) meticulously chronicled
            Dublin in <Text style={styles.cyanWorkHighlight}>Ulysses</Text>,
            famously remarking that if the city were destroyed, it could be
            rebuilt from his words.
          </Text>
        );
      case 'person_wilde':
        return (
          <Text style={styles.bioText}>
            Born at 1 Merrion Square, Oscar Wilde (1854–1900) sharpened his
            dazzling wit in Dublin before penning{' '}
            <Text style={styles.cyanWorkHighlight}>
              The Picture of Dorian Gray
            </Text>{' '}
            and{' '}
            <Text style={styles.cyanWorkHighlight}>
              The Importance of Being Earnest
            </Text>
            .
          </Text>
        );
      case 'person_stoker':
        return (
          <Text style={styles.bioText}>
            Bram Stoker (1847–1912) worked as a civil servant at Dublin Castle
            and drew inspiration from Dublin’s medieval crypts to create his
            1897 Gothic masterpiece{' '}
            <Text style={styles.cyanWorkHighlight}>Dracula</Text>.
          </Text>
        );
      case 'person_lynott':
        return (
          <Text style={styles.bioText}>
            Philip Parris Lynott (1949–1986), charismatic frontman of{' '}
            <Text style={styles.cyanWorkHighlight}>Thin Lizzy</Text>, fused
            Irish folklore and Dublin swagger in anthems like{' '}
            <Text style={styles.cyanWorkHighlight}>Jailbreak</Text> and{' '}
            <Text style={styles.cyanWorkHighlight}>
              The Boys Are Back in Town
            </Text>
            .
          </Text>
        );
      case 'person_hansard':
        return (
          <Text style={styles.bioText}>
            Academy Award winner and frontman of The Frames, Glen Hansard honed
            his voice busking on Grafton Street before starring in{' '}
            <Text style={styles.cyanWorkHighlight}>Once</Text> and winning an
            Oscar for{' '}
            <Text style={styles.cyanWorkHighlight}>Falling Slowly</Text>.
          </Text>
        );
      case 'person_hoffmann':
        return (
          <Text style={styles.bioText}>
            E.T.A. Hoffmann (1776–1822) conducted opera in Dresden and turned
            its Baroque gates and Elbe riverbanks into an enchanted dreamscape
            in <Text style={styles.cyanWorkHighlight}>The Golden Pot</Text>.
          </Text>
        );
      case 'person_wagner':
        return (
          <Text style={styles.bioText}>
            Serving as Royal Saxon Court Conductor in Dresden, Richard Wagner
            conducted the world premieres of{' '}
            <Text style={styles.cyanWorkHighlight}>
              The Flying Dutchman
            </Text>{' '}
            and <Text style={styles.cyanWorkHighlight}>Tannhäuser</Text> at the
            Semperoper.
          </Text>
        );
      case 'person_kafka':
        return (
          <Text style={styles.bioText}>
            Franz Kafka (1883–1924) spent his life within steps of Prague’s
            Old Town Square, transforming its labyrinthine alleys into{' '}
            <Text style={styles.cyanWorkHighlight}>The Metamorphosis</Text> and{' '}
            <Text style={styles.cyanWorkHighlight}>The Trial</Text>.
          </Text>
        );
      case 'person_dvorak':
        return (
          <Text style={styles.bioText}>
            Antonín Dvořák (1841–1904) wove Bohemian folk spirit into{' '}
            <Text style={styles.cyanWorkHighlight}>
              From the New World
            </Text>{' '}
            and conducted the Czech Philharmonic’s inaugural concert at Prague’s
            Rudolfinum.
          </Text>
        );
      default:
        return (
          <Text style={styles.bioText}>
            {person.bio_summary} Walk the curated historical trail and
            experience {trailCity}’s living cultural geography firsthand.
          </Text>
        );
    }
  };

  // Curated Trailer metadata
  const trailerMeta = (() => {
    switch (person.id) {
      case 'person_wagner':
        return {
          title: 'SEMPEROPER // DRESDEN OPERA PREMIERES',
          soundtrack: 'Tannhäuser Overture • Dresden Court Orchestra Archive',
          synopsis:
            'Explore Theaterplatz and Brühl’s Terrace where Richard Wagner reshaped European opera before the 1849 Dresden uprising.',
        };
      case 'person_hoffmann':
        return {
          title: 'THE GOLDEN POT // DRESDEN ROMANTICISM',
          soundtrack: 'Undine & Romantic Nocturnes • Dresden 1814',
          synopsis:
            'From the Black Gate at Albertplatz to the Elbe meadows at Linkesches Bad, trace Hoffmann’s supernatural Dresden fairy tale.',
        };
      case 'person_kafka':
        return {
          title: 'KAFKA // LABYRINTH OF OLD TOWN PRAGUE',
          soundtrack: 'Prague Chamber Strings • Staré Město Archive',
          synopsis:
            'Walk from Kinsky Palace on Old Town Square up to the miniature blue cottage at No. 22 Golden Lane.',
        };
      case 'person_dvorak':
        return {
          title: 'DVOŘÁK & MOZART // PRAGUE SYMPHONIC TRAIL',
          soundtrack: 'Symphony No. 9 & Don Giovanni • Rudolfinum Archive',
          synopsis:
            'Step inside the Estates Theatre and Dvořák Hall overlooking the Vltava River.',
        };
      case 'person_lynott':
        return {
          title: 'THIN LIZZY // LIVE ON HARRY STREET',
          soundtrack: 'Jailbreak & Whiskey in the Jar (Mercury Records Master)',
          synopsis:
            '1970s footage of the Zodiac Lounge, the bronze monument on Harry Street, and twin Gibson Les Paul riffs.',
        };
      case 'person_hansard':
        return {
          title: 'ONCE // GRAFTON STREET GUERILLA DUET',
          soundtrack: 'Falling Slowly (Summit Entertainment / BMG Original Track)',
          synopsis:
            "Director John Carney's concealed camera opening on Grafton Street with Glen Hansard and Markéta Irglová.",
        };
      default:
        return {
          title: `${trail.title.toUpperCase()} // ARCHIVAL PREVIEW`,
          soundtrack: `${trailCity} Cultural Audio Archive`,
          synopsis: person.bio_summary,
        };
    }
  })();

  // Responsive full-bleed top portrait height across small, standard, and large phones
  const portraitHeight = Math.min(
    Math.max(Math.round(screenHeight * 0.62), 400),
    580
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Floating Overlay Navigation Bar over Top of Portrait */}
      <View
        style={[
          styles.floatingHeader,
          { paddingTop: insets.top + (Platform.OS === 'ios' ? 6 : 10) },
        ]}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.circleIconButton,
            pressed && styles.circleIconButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>

        <Text style={styles.traylzWordmark}>{categoryHeaderTitle}</Text>

        <Pressable
          onPress={handleFavoritePress}
          style={({ pressed }) => [
            styles.circleIconButton,
            styles.favoriteButton,
            favorited && styles.favoriteButtonActive,
            pressed && styles.circleIconButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            favorited ? 'Remove from favorites' : 'Add to favorites'
          }
        >
          <Text
            style={[styles.starGlyph, favorited && styles.starGlyphActive]}
          >
            {favorited ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>

      {/* Toast Feedback Banner */}
      {toastMessage && (
        <Animated.View
          style={[
            styles.toastHUD,
            {
              top: insets.top + 60,
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.toastInner}>
            <Text style={styles.toastStar}>★</Text>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        </Animated.View>
      )}

      {/* Scrollable Editorial Screen */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 48 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-Bleed Portrait Image Reaching Top Edge of Screen */}
        <View style={[styles.portraitContainer, { height: portraitHeight }]}>
          <Image
  source={resolveImageSource(trail.hero_image_url)}
  style={styles.portraitImage}
/>

          {/* Subtle top scrim for header legibility */}
          <View style={styles.topScrim} pointerEvents="none" />

          {/* Smooth bottom dark gradient fade into #0A0A0C */}
          <View style={styles.fadeContainer} pointerEvents="none">
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.0)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.08)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.20)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.38)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.58)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.78)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: 'rgba(10, 10, 12, 0.94)' }]} />
            <View style={[styles.fadeBand, { backgroundColor: '#0A0A0C' }]} />
          </View>
        </View>

        {/* Name, Trail Title, Description & Centered CTAs */}
        <View style={styles.editorialBody}>
          <Text style={styles.figureName}>{person.name.toUpperCase()}</Text>
          <Text style={styles.trailSubtitle}>{trail.title.toUpperCase()}</Text>

          {/* Description directly beneath Name / Title */}
          <View style={styles.bioContainer}>
            {renderBioWithHighlightedWorks()}
          </View>

          <Pressable
            onPress={handleStartTrail}
            style={({ pressed }) => [
              styles.startTrailButton,
              pressed && styles.startTrailButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Start Trail"
          >
            <Text style={styles.startTrailButtonText}>START TRAIL</Text>
          </Pressable>

          <Pressable
            onPress={() => setIsTrailerVisible(true)}
            style={({ pressed }) => [
              styles.watchTrailerTrigger,
              pressed && styles.watchTrailerTriggerPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Watch Trailer Preview"
          >
            <Text style={styles.watchTrailerTriggerText}>► WATCH TRAILER</Text>
          </Pressable>

          {/* Collapsible Stops Accordion (Hidden by Default) */}
          <View style={styles.accordionSection}>
            <Pressable
              onPress={handleToggleStops}
              style={({ pressed }) => [
                styles.accordionToggleRow,
                isStopsOpen && styles.accordionToggleRowOpen,
                pressed && styles.accordionToggleRowPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Toggle ${stopsData.length} stops list`}
            >
              <Text
                style={[
                  styles.accordionToggleText,
                  isStopsOpen && styles.accordionToggleTextOpen,
                ]}
              >
                {stopsData.length}{' '}
                {stopsData.length === 1
                  ? 'POINT OF INTEREST'
                  : 'POINTS OF INTEREST'}
                {'  '}
                {isStopsOpen ? '▴' : '▾'}
              </Text>
            </Pressable>

            {isStopsOpen && (
              <View style={styles.stopsList}>
                {stopsData.map((item, idx) => (
                  <View key={idx} style={styles.stopCard}>
                    <View style={styles.stopNumberCol}>
                      <Text style={styles.stopNumberText}>
                        {String(item.sequence).padStart(2, '0')}
                      </Text>
                    </View>

                    <View style={styles.stopInfoCol}>
                      <Text style={styles.stopPlaceName}>
                        {item.place?.name
                          ? item.place.name.toUpperCase()
                          : `STOP ${item.sequence}`}
                      </Text>

                      {item.event?.title ? (
                        <Text style={styles.stopSubtitle}>
                          {item.event.title}
                        </Text>
                      ) : null}

                      {item.place?.address ? (
                        <Text style={styles.stopAddress}>
                          📍 {item.place.address}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* ► WATCH TRAILER PREVIEW MODAL */}
      <Modal
        visible={isTrailerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsTrailerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <View style={styles.modalLiveDot} />
                <Text style={styles.modalHeaderTitle}>CINEMATIC PREVIEW</Text>
              </View>
              <Pressable
                onPress={() => setIsTrailerVisible(false)}
                style={styles.modalCloseButton}
                accessibilityRole="button"
                accessibilityLabel="Close Preview"
              >
                <Text style={styles.modalCloseGlyph}>✕</Text>
              </Pressable>
            </View>

            <View style={styles.videoPlayerFrame}>
              <Image
                source={resolveImageSource(trail.hero_image_url)}
                style={styles.videoPlayerPoster}
                resizeMode="cover"
              />
              <View style={styles.videoPlayerOverlay} />

              <Pressable
                onPress={() => setIsPlaying(!isPlaying)}
                style={styles.centerPlayButton}
              >
                <Text style={styles.centerPlayGlyph}>
                  {isPlaying ? '❚❚' : '►'}
                </Text>
              </Pressable>

              <View style={styles.videoTimecodeBar}>
                <Text style={styles.videoTimecodeText}>4K CELLULOID // 24 FPS</Text>
                <Text style={styles.videoTimecodeText}>
                  {isPlaying ? '00:48 / 01:30' : 'PAUSED'}
                </Text>
              </View>

              <View style={styles.scrubberContainer}>
                <View style={styles.scrubberTrack}>
                  <View
                    style={[
                      styles.scrubberFill,
                      { width: isPlaying ? '53%' : '35%' },
                    ]}
                  />
                </View>
              </View>
            </View>

            <View style={styles.trailerDetailsBlock}>
              <Text style={styles.trailerMetaTitle}>{trailerMeta.title}</Text>
              <Text style={styles.trailerMetaSoundtrack}>
                🎵 {trailerMeta.soundtrack}
              </Text>
              <Text style={styles.trailerMetaSynopsis}>
                {trailerMeta.synopsis}
              </Text>
            </View>

            <Pressable
              onPress={() => setIsTrailerVisible(false)}
              style={styles.modalDismissPill}
            >
              <Text style={styles.modalDismissText}>CLOSE PREVIEW</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A0C',
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 20,
  },
  circleIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(10, 10, 12, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleIconButtonPressed: {
    opacity: 0.7,
  },
  backChevron: {
    color: '#38E8E1',
    fontSize: 24,
    fontWeight: '700',
    marginTop: -2,
  },
  traylzWordmark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 4,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  favoriteButton: {
    borderWidth: 1.5,
    borderColor: '#38E8E1',
  },
  favoriteButtonActive: {
    backgroundColor: 'rgba(56, 232, 225, 0.25)',
    borderColor: '#38E8E1',
  },
  starGlyph: {
    color: '#38E8E1',
    fontSize: 18,
    lineHeight: 20,
  },
  starGlyphActive: {
    color: '#38E8E1',
  },
  toastHUD: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 30,
    alignItems: 'center',
  },
  toastInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0E1117',
    borderWidth: 1.5,
    borderColor: '#38E8E1',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  toastStar: {
    color: '#38E8E1',
    fontSize: 14,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 0,
  },
  portraitContainer: {
    width: '100%',
    backgroundColor: '#0A0A0C',
    position: 'relative',
  },
  portraitImage: {
    width: '100%',
    height: '100%',
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    backgroundColor: 'rgba(10, 10, 12, 0.32)',
  },
  fadeContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 190,
  },
  fadeBand: {
    flex: 1,
  },
  editorialBody: {
    paddingHorizontal: 22,
    marginTop: -24,
  },
  figureName: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2.5,
    textAlign: 'center',
    textTransform: 'uppercase',
    lineHeight: 37,
  },
  trailSubtitle: {
    color: '#38E8E1',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
    textTransform: 'uppercase',
    marginTop: 6,
  },
  bioContainer: {
    marginTop: 14,
    paddingHorizontal: 4,
  },
  bioText: {
    color: '#C6CDD8',
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400',
    textAlign: 'center',
  },
  cyanWorkHighlight: {
    color: '#38E8E1',
    fontWeight: '800',
  },
  startTrailButton: {
    alignSelf: 'center',
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 44,
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#38E8E1',
    backgroundColor: 'rgba(56, 232, 225, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  startTrailButtonPressed: {
    backgroundColor: 'rgba(56, 232, 225, 0.22)',
  },
  startTrailButtonText: {
    color: '#38E8E1',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  watchTrailerTrigger: {
    alignSelf: 'center',
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  watchTrailerTriggerPressed: {
    opacity: 0.65,
  },
  watchTrailerTriggerText: {
    color: '#38E8E1',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  accordionSection: {
    marginTop: 30,
    paddingBottom: 24,
  },
  accordionToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  accordionToggleRowOpen: {
    borderColor: 'rgba(56, 232, 225, 0.35)',
    backgroundColor: 'rgba(56, 232, 225, 0.06)',
  },
  accordionToggleRowPressed: {
    opacity: 0.8,
  },
  accordionToggleText: {
    color: '#8E95A5',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  accordionToggleTextOpen: {
    color: '#38E8E1',
  },
  stopsList: {
    marginTop: 14,
    gap: 10,
  },
  stopCard: {
    flexDirection: 'row',
    backgroundColor: '#101217',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 14,
    alignItems: 'flex-start',
  },
  stopNumberCol: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    marginTop: 2,
  },
  stopNumberText: {
    color: '#38E8E1',
    fontSize: 12,
    fontWeight: '800',
  },
  stopInfoCol: {
    flex: 1,
    gap: 4,
  },
  stopPlaceName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  stopSubtitle: {
    color: '#9EABB8',
    fontSize: 12.5,
    fontWeight: '500',
    lineHeight: 17,
  },
  stopAddress: {
    color: '#656F80',
    fontSize: 11,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 12, 0.96)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#101319',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.35)',
    padding: 18,
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38E8E1',
  },
  modalHeaderTitle: {
    color: '#38E8E1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  modalCloseButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseGlyph: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  videoPlayerFrame: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlayerPoster: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  videoPlayerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 12, 0.6)',
  },
  centerPlayButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(56, 232, 225, 0.2)',
    borderWidth: 2,
    borderColor: '#38E8E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlayGlyph: {
    color: '#38E8E1',
    fontSize: 20,
    fontWeight: '800',
  },
  videoTimecodeBar: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  videoTimecodeText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  scrubberContainer: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
  },
  scrubberTrack: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 1.5,
  },
  scrubberFill: {
    height: 3,
    backgroundColor: '#38E8E1',
    borderRadius: 1.5,
  },
  trailerDetailsBlock: {
    marginTop: 14,
    gap: 6,
  },
  trailerMetaTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  trailerMetaSoundtrack: {
    color: '#38E8E1',
    fontSize: 11,
    fontWeight: '700',
  },
  trailerMetaSynopsis: {
    color: '#8E95A5',
    fontSize: 11,
    lineHeight: 16,
  },
  modalDismissPill: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#38E8E1',
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDismissText: {
    color: '#38E8E1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
});