import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TRAILS, PEOPLE, CATEGORIES } from '@/src/core/graph/cities/dublinSeedGraph';
import { useFavoritesStore } from '@/src/core/store/favoritesStore';
import { resolveImageSource } from '@/src/core/graph/types';

export default function FavouritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { favoriteTrailIds, toggleFavorite, setActiveTrail } = useFavoritesStore();

  const favoriteEntries = favoriteTrailIds
    .map((trailId) => {
      const trail = TRAILS.find((t) => t.id === trailId);
      if (!trail) return null;
      const person = PEOPLE.find((p) => p.id === trail.featured_person_id);
      if (!person) return null;
      const category = CATEGORIES.find((c) => c.id === trail.category_id);
      return { trail, person, category };
    })
    .filter(Boolean) as {
    trail: (typeof TRAILS)[0];
    person: (typeof PEOPLE)[0];
    category: (typeof CATEGORIES)[0] | undefined;
  }[];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + (Platform.OS === 'ios' ? 8 : 14) },
        ]}
      >
        <View>
          <Text style={styles.headerKicker}>ARCHIVE DOSSIERS</Text>
          <Text style={styles.headerTitle}>FAVOURITES</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countBadgeStar}>★</Text>
          <Text style={styles.countBadgeText}>
            {favoriteEntries.length} {favoriteEntries.length === 1 ? 'TRAIL' : 'TRAILS'}
          </Text>
        </View>
      </View>

      {/* Subheader summary */}
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderText}>
          SAVED DUBLIN EXPEDITIONS & CULTURAL FIGURES
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {favoriteEntries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyStarCircle}>
              <Text style={styles.emptyStarGlyph}>☆</Text>
            </View>
            <Text style={styles.emptyTitle}>NO BOOKMARKED TRAILS</Text>
            <Text style={styles.emptySubtitle}>
              Tap the electric cyan star on any figure dossier to pin it to your personal Dublin archive.
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)')}
              style={styles.exploreCtaPill}
            >
              <Text style={styles.exploreCtaText}>BROWSE CATEGORIES</Text>
              <Text style={styles.exploreCtaArrow}>→</Text>
            </Pressable>
          </View>
        ) : (
          favoriteEntries.map(({ trail, person, category }) => (
            <View key={trail.id} style={styles.cardContainer}>
              {/* Full Width Image Banner */}
              <View style={styles.cardImageContainer}>
                <Image
                  source={resolveImageSource(person.portrait_image_url)}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View style={styles.cardGradient} />
                <View style={styles.cardCyanEdge} />

                {/* Top Badge & Unfavorite Button */}
                <View style={styles.cardTopRow}>
                  <View style={styles.catPill}>
                    <Text style={styles.catPillText}>
                      {category?.title.toUpperCase() || 'DUBLIN'}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => toggleFavorite(trail.id)}
                    style={styles.unfavoriteButton}
                    accessibilityRole="button"
                    accessibilityLabel="Remove from favourites"
                  >
                    <Text style={styles.unfavoriteStar}>★</Text>
                  </Pressable>
                </View>

                {/* Bottom Card Meta */}
                <View style={styles.cardBottomMeta}>
                  <Text style={styles.cardPersonName}>{person.name.toUpperCase()}</Text>
                  <Text style={styles.cardTrailTitle}>{trail.title.toUpperCase()}</Text>

                  <View style={styles.cardMetricsRow}>
                    <Text style={styles.cardMetricText}>
                      ⏱ {trail.estimated_duration_min} MIN
                    </Text>
                    <Text style={styles.cardMetricDot}>•</Text>
                    <Text style={styles.cardMetricText}>
                      📍 {trail.distance_km} KM
                    </Text>
                    <Text style={styles.cardMetricDot}>•</Text>
                    <Text style={styles.cardMetricText}>
                      {trail.stops.length} STOPS
                    </Text>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.cardActionRow}>
                <Pressable
                  onPress={() => router.push(`/dossier/${trail.id}` as any)}
                  style={styles.viewDossierButton}
                >
                  <Text style={styles.viewDossierText}>VIEW DOSSIER</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setActiveTrail(trail.id);
                    router.push('/(tabs)/active-trail');
                  }}
                  style={styles.startTrailButton}
                >
                  <Text style={styles.startTrailButtonText}>START TRAIL</Text>
                  <Text style={styles.startTrailButtonArrow}>→</Text>
                </Pressable>
              </View>
            </View>
          ))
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: '#0A0A0C',
  },
  headerKicker: {
    color: '#38E8E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
    borderWidth: 1,
    borderColor: '#38E8E1',
  },
  countBadgeStar: {
    color: '#38E8E1',
    fontSize: 12,
  },
  countBadgeText: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subHeader: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#0D0E13',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  subHeaderText: {
    color: '#6E7687',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingVertical: 70,
  },
  emptyStarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 232, 225, 0.3)',
    backgroundColor: 'rgba(56, 232, 225, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyStarGlyph: {
    color: '#38E8E1',
    fontSize: 28,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#7B8497',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 24,
  },
  exploreCtaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#38E8E1',
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
  },
  exploreCtaText: {
    color: '#38E8E1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  exploreCtaArrow: {
    color: '#38E8E1',
    fontSize: 13,
    fontWeight: '800',
  },
  cardContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: '#101218',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1C202B',
    overflow: 'hidden',
  },
  cardImageContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
    justifyContent: 'space-between',
    padding: 16,
  },
  cardImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  cardGradient: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 12, 0.72)',
  },
  cardCyanEdge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 3.5,
    backgroundColor: '#38E8E1',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 3,
    backgroundColor: 'rgba(10, 10, 12, 0.85)',
    borderWidth: 1,
    borderColor: '#38E8E1',
  },
  catPillText: {
    color: '#38E8E1',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  unfavoriteButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(10, 10, 12, 0.8)',
    borderWidth: 1,
    borderColor: '#38E8E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unfavoriteStar: {
    color: '#38E8E1',
    fontSize: 16,
  },
  cardBottomMeta: {
    gap: 4,
  },
  cardPersonName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },
  cardTrailTitle: {
    color: '#38E8E1',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  cardMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  cardMetricText: {
    color: '#9EABB8',
    fontSize: 9.5,
    fontWeight: '700',
  },
  cardMetricDot: {
    color: '#4B5263',
    fontSize: 9.5,
  },
  cardActionRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#171A24',
    backgroundColor: '#0D0F14',
  },
  viewDossierButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDossierText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  startTrailButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: 'rgba(56, 232, 225, 0.12)',
    borderWidth: 1,
    borderColor: '#38E8E1',
  },
  startTrailButtonText: {
    color: '#38E8E1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  startTrailButtonArrow: {
    color: '#38E8E1',
    fontSize: 12,
    fontWeight: '800',
  },
});
