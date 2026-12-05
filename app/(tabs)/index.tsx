import React, { useState, useEffect } from 'react';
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
import * as Location from 'expo-location';
import { CATEGORY_BANNER_CONFIG } from '@/src/core/graph/cities/dublinSeedGraph';
import {
  SupportedCity,
  detectNearestCity,
} from '@/src/core/graph/graphEngine';

const CITIES: SupportedCity[] = ['Dublin', 'Dresden', 'Prague'];

const CATEGORY_BANNERS = [
  {
    id: 'banner_explore',
    slug: CATEGORY_BANNER_CONFIG.history.slug,
    title: CATEGORY_BANNER_CONFIG.history.title,
    image_url: CATEGORY_BANNER_CONFIG.history.image_url,
    fallback_color: CATEGORY_BANNER_CONFIG.history.fallback_color,
  },
  {
    id: 'banner_music',
    slug: CATEGORY_BANNER_CONFIG.music.slug,
    title: CATEGORY_BANNER_CONFIG.music.title,
    image_url: CATEGORY_BANNER_CONFIG.music.image_url,
    fallback_color: CATEGORY_BANNER_CONFIG.music.fallback_color,
  },
  {
    id: 'banner_literature',
    slug: CATEGORY_BANNER_CONFIG.literature.slug,
    title: CATEGORY_BANNER_CONFIG.literature.title,
    image_url: CATEGORY_BANNER_CONFIG.literature.image_url,
    fallback_color: CATEGORY_BANNER_CONFIG.literature.fallback_color,
  },
  {
    id: 'banner_film',
    slug: CATEGORY_BANNER_CONFIG.film.slug,
    title: CATEGORY_BANNER_CONFIG.film.title,
    image_url: CATEGORY_BANNER_CONFIG.film.image_url,
    fallback_color: CATEGORY_BANNER_CONFIG.film.fallback_color,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedCity, setSelectedCity] = useState<SupportedCity>('Dublin');

  // Auto-detect user's nearest supported city via GPS on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!mounted) return;
        const nearest = detectNearestCity(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setSelectedCity(nearest);
      } catch {
        // Fallback smoothly to Dublin if offline/denied
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const cycleCity = () => {
    const idx = CITIES.indexOf(selectedCity);
    const next = CITIES[(idx + 1) % CITIES.length];
    setSelectedCity(next);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Top Bar: Location Pill Left, Centered TRAYLZ Logo, Spacer Right */}
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + (Platform.OS === 'ios' ? 8 : 12) },
        ]}
      >
        <Pressable
          onPress={cycleCity}
          style={({ pressed }) => [
            styles.cityPill,
            pressed && styles.cityPillPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Active city ${selectedCity}. Tap to switch city.`}
        >
          <View style={styles.cityDot} />
          <Text style={styles.cityPillText}>{selectedCity.toUpperCase()}</Text>
          <Text style={styles.cityChevron}>▾</Text>
        </Pressable>

        <Text style={styles.brandTitle}>TRAYLZ</Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Edge-to-Edge Full-Bleed Category Banners */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 84 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {CATEGORY_BANNERS.map((banner) => (
          <Pressable
            key={banner.id}
            onPress={() =>
              router.push(
                `/category/${banner.slug}?city=${selectedCity}` as any
              )
            }
            style={({ pressed }) => [
              styles.bannerCard,
              { backgroundColor: banner.fallback_color },
              pressed && styles.bannerCardPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={banner.title}
          >
            <Image
              source={{ uri: banner.image_url }}
              style={styles.bannerImage}
              resizeMode="cover"
            />

            <View style={styles.bottomGradient} pointerEvents="none">
              <View style={[styles.gradientSlice, { backgroundColor: 'rgba(0, 0, 0, 0.0)' }]} />
              <View style={[styles.gradientSlice, { backgroundColor: 'rgba(0, 0, 0, 0.12)' }]} />
              <View style={[styles.gradientSlice, { backgroundColor: 'rgba(0, 0, 0, 0.28)' }]} />
              <View style={[styles.gradientSlice, { backgroundColor: 'rgba(0, 0, 0, 0.45)' }]} />
              <View style={[styles.gradientSlice, { backgroundColor: 'rgba(0, 0, 0, 0.65)' }]} />
            </View>

            <View style={styles.titleAnchor} pointerEvents="none">
              <Text style={styles.categoryTitle}>{banner.title}</Text>
            </View>
          </Pressable>
        ))}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#0A0A0C',
  },
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 232, 225, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.35)',
    minWidth: 88,
    justifyContent: 'center',
  },
  cityPillPressed: {
    backgroundColor: 'rgba(56, 232, 225, 0.2)',
  },
  cityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#38E8E1',
  },
  cityPillText: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  cityChevron: {
    color: '#38E8E1',
    fontSize: 10,
    fontWeight: '800',
  },
  brandTitle: {
    color: '#38E8E1',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 5,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 88,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#0A0A0C',
  },
  scrollContent: {
    paddingTop: 0,
    paddingHorizontal: 0,
    marginHorizontal: 0,
  },
  bannerCard: {
    width: '100%',
    height: 220,
    position: 'relative',
    overflow: 'hidden',
  },
  bannerCardPressed: {
    opacity: 0.94,
  },
  bannerImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    flexDirection: 'column',
  },
  gradientSlice: {
    flex: 1,
  },
  titleAnchor: {
    position: 'absolute',
    bottom: 22,
    left: 20,
  },
  categoryTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
});