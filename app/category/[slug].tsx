import React from 'react';
import { resolveImageSource } from '@/src/core/graph/types';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORIES } from '@/src/core/graph/cities/dublinSeedGraph';
import {
  PEOPLE,
  SupportedCity,
  getTrailsByCategory,
} from '@/src/core/graph/graphEngine';
import { Person, Trail } from '@/src/core/graph/types';

interface FeaturedEntry {
  trail: Trail;
  person: Person;
}

const CITY_CATEGORY_DESCRIPTIONS: Record<
  SupportedCity,
  Record<string, string>
> = {
  Dublin: {
    explore:
      'Traverse the living cultural geography of Dublin across literature, rock, and indie cinema.',
    literature:
      'Walk the haunted, poetic streets of James Joyce, Bram Stoker, and Oscar Wilde.',
    music:
      'From Phil Lynott and Thin Lizzy to the raw busking pulse of Grafton Street.',
    film:
      'Cinematic Dublin captured on celluloid, from John Carney’s Once to street dramas.',
  },
  Dresden: {
    explore:
      'Explore Dresden’s Romantic salons, Elbe riverbanks, and legendary opera stages.',
    literature:
      'Step into the uncanny Romantic world of E.T.A. Hoffmann’s The Golden Pot across Dresden.',
    music:
      'From Richard Wagner’s Semperoper premieres to revolutionary symphonies along the Elbe.',
    film:
      'Baroque facades and riverside vistas that framed classic European cinema in Dresden.',
  },
  Prague: {
    explore:
      'Wander Prague’s labyrinthine Old Town alleys, castle lanes, and concert halls.',
    literature:
      'Trace Franz Kafka’s footsteps from Old Town Square up to Golden Lane No. 22.',
    music:
      'From Mozart’s Don Giovanni at Estates Theatre to Antonín Dvořák at the Rudolfinum.',
    film:
      'Candlelit cobbles and Rococo theatres immortalized on screen in Prague.',
  },
};

export default function CategoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { slug, city } = useLocalSearchParams<{
    slug: string;
    city?: SupportedCity;
  }>();

  const currentSlug = (slug || 'explore').toLowerCase();
  const activeCity: SupportedCity =
    city === 'Dresden' || city === 'Prague' ? city : 'Dublin';

  const matchedCategory = CATEGORIES.find(
    (c) => c.slug.toLowerCase() === currentSlug
  );

  const categoryTitle =
    currentSlug === 'explore'
      ? 'EXPLORE'
      : matchedCategory?.title.toUpperCase() || currentSlug.toUpperCase();

  const categoryDescription =
    CITY_CATEGORY_DESCRIPTIONS[activeCity]?.[currentSlug] ||
    matchedCategory?.description ||
    `${activeCity} cultural walking trails and stories.`;

  const candidateTrails = getTrailsByCategory(currentSlug, {
    includePlaceholders: true,
    city: activeCity,
  });

  const featuredEntries: FeaturedEntry[] = [];
  for (const trail of candidateTrails) {
    const person = PEOPLE.find((p) => p.id === trail.featured_person_id);
    if (!person) continue;
    featuredEntries.push({ trail, person });
  }

  const cardHeight = Math.min(
    Math.max(Math.round(screenHeight * 0.66), 470),
    600
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Minimal Top Bar */}
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top + (Platform.OS === 'ios' ? 8 : 12) },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backButtonGlyph}>‹</Text>
        </Pressable>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {categoryTitle}
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Editorial Category Lead */}
      <View style={styles.overviewBar}>
        <Text style={styles.overviewText}>{categoryDescription}</Text>
      </View>

      {/* Cinematic Full-Bleed Portrait Cards */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 44 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {featuredEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>
              MORE {activeCity.toUpperCase()} TRAILS COMING SOON
            </Text>
            <Text style={styles.emptyStateSubtext}>
              Switch to Explore, Literature, or Music to walk available{' '}
              {activeCity} stories.
            </Text>
          </View>
        ) : (
          featuredEntries.map(({ trail, person }) => {
            return (
              <Pressable
                key={trail.id}
                onPress={() => router.push(`/dossier/${trail.id}` as any)}
                style={({ pressed }) => [
                  styles.portraitCard,
                  { height: cardHeight },
                  pressed && styles.portraitCardPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Open trail for ${person.name}`}
              >
                {/* Unobstructed Portrait Image */}
                <Image
                  source={resolveImageSource(trail.hero_image_url)}
                  style={styles.cardImage}
                  resizeMode="cover"
                />

                {/* Single Floating Translucent Glass Panel */}
                <View style={styles.glassPanel}>
                  <Text style={styles.personName} numberOfLines={1}>
                    {person.name.toUpperCase()}
                  </Text>

                  <Text style={styles.trailTitle} numberOfLines={1}>
                    {trail.title}
                  </Text>

                  <View style={styles.inlineMetaRow}>
                    <Text style={styles.inlineMetaText}>
                      {trail.estimated_duration_min} MIN
                    </Text>
                    <Text style={styles.metaDot}>•</Text>
                    <Text style={styles.inlineMetaText}>
                      {trail.distance_km} KM
                    </Text>
                    <Text style={styles.metaDot}>•</Text>
                    <Text style={styles.inlineMetaText}>
                      {trail.stops.length}{' '}
                      {trail.stops.length === 1 ? 'STOP' : 'STOPS'}
                    </Text>
                  </View>

                  <View style={styles.hairlineDivider} />

                  <View style={styles.ctaRow}>
                    <Text style={styles.ctaText}>OPEN TRAIL</Text>
                    <Text style={styles.ctaArrow}>→</Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0C',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
    backgroundColor: '#0A0A0C',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.65,
  },
  backButtonGlyph: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '400',
    marginTop: -2,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  overviewBar: {
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 18,
    backgroundColor: '#0A0A0C',
  },
  overviewText: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 2,
    gap: 24,
  },
  emptyState: {
    paddingHorizontal: 24,
    paddingVertical: 60,
    alignItems: 'center',
    gap: 8,
  },
  emptyStateTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2.5,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  portraitCard: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#12141C',
  },
  portraitCardPressed: {
    opacity: 0.95,
    transform: [{ scale: 0.993 }],
  },
  cardImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  glassPanel: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 15,
    backgroundColor: 'rgba(10, 12, 18, 0.66)',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  personName: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 3,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  trailTitle: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.8,
    textAlign: 'center',
    marginTop: 4,
  },
  inlineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },
  inlineMetaText: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  metaDot: {
    color: '#38E8E1',
    fontSize: 10,
  },
  hairlineDivider: {
    width: '100%',
    height: 0.5,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginTop: 14,
    marginBottom: 12,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    color: '#38E8E1',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 2.5,
  },
  ctaArrow: {
    color: '#38E8E1',
    fontSize: 14,
    fontWeight: '600',
  },
});