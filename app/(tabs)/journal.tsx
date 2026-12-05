import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface JournalEntry {
  id: string;
  category: string;
  dateStr: string;
  title: string;
  teaser: string;
  body: string;
  location: string;
  coordinates: string;
  tags: string[];
}

const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'journal_bloomsday',
    category: 'LITERATURE // ULYSSES',
    dateStr: 'JUNE 16, 1904',
    title: 'THE MORAL PUB & THE FOURPENNY TALISMAN',
    teaser: 'Following Leopold Bloom across Duke Street to Lincoln Place.',
    body: 'In Ulysses, Joyce immortalized Davy Byrnes as a "moral pub" where Bloom took cheese and burgundy aloof from tavern brawls. Just down the cobblestones on Lincoln Place, Sweny’s Pharmacy preserved the exact citrus recipe of Bloom’s lucky lemon soap talisman. Volunteers still recite passages daily in the 1853 apothecary room.',
    location: 'Davy Byrnes & Sweny’s Pharmacy, Dublin 2',
    coordinates: '53.3422° N, 6.2586° W',
    tags: ['JAMES JOYCE', 'PUBLIC DOMAIN', 'HIDDEN GEM'],
  },
  {
    id: 'journal_lynott',
    category: 'MUSIC // CELTIC ROCK',
    dateStr: '1971 — 1986',
    title: 'THE BLACK ROSE OF HARRY STREET',
    teaser: 'The Zodiac Lounge and the dual-guitar rock renaissance.',
    body: 'Just steps off Grafton Street, the bronze effigy of Phil Lynott leans with cool grace against his bass on Harry Street. In the 1970s, the cellar of Bruxelles was Dublin’s rock parliament, where Thin Lizzy, Gary Moore, and Skid Row bonded over Irish poetry and high-decibel Marshall stacks.',
    location: 'Bruxelles & Duke Street, Dublin 2',
    coordinates: '53.3409° N, 6.2608° W',
    tags: ['PHIL LYNOTT', 'THIN LIZZY', 'CELTIC ROCK'],
  },
  {
    id: 'journal_once',
    category: 'FILM // INDIE CINEMA',
    dateStr: 'JANUARY 2006',
    title: 'GRAFTON STREET GUERILLA CINEMA',
    teaser: 'Concealed cameras, raw acoustics, and an Academy Award.',
    body: 'Shot on a meager €130,000 budget, John Carney used telephoto lenses inside parked vans on Grafton Street to capture Glen Hansard belting "Say It to Me Now" unamplified in the winter dusk. Minutes away inside Walton’s Music Shop, the piano chords for "Falling Slowly" were born.',
    location: 'Grafton Street & George’s Street, Dublin 2',
    coordinates: '53.3412° N, 6.2597° W',
    tags: ['GLEN HANSARD', 'ONCE', 'ACADEMY AWARD'],
  },
];

const HISTORICAL_ALIASES = [
  {
    alias: 'F.W. Sweny & Co. Chemists',
    period: 'Est. 1853',
    modern: "Sweny's Joycean Cultural Centre",
  },
  {
    alias: "Davy Byrnes Moral Pub",
    period: 'Est. 1897',
    modern: 'Davy Byrnes Pub (Duke Street)',
  },
  {
    alias: 'Waltons Musical Instruments Ltd',
    period: '1922 — 2013',
    modern: "The Once Piano Showroom (George's St)",
  },
  {
    alias: 'The Zodiac Lounge',
    period: 'Est. 1968',
    modern: 'Bruxelles (Harry Street)',
  },
];

export default function JournalScreen() {
  const insets = useSafeAreaInsets();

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
          <Text style={styles.headerKicker}>DUBLIN FIELD LOG</Text>
          <Text style={styles.headerTitle}>JOURNAL</Text>
        </View>

        <View style={styles.editionBadge}>
          <Text style={styles.editionText}>EDITION 01</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Curated Field Log Entries */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ARCHIVAL FIELD NOTES</Text>
          <Text style={styles.sectionKicker}>CURATED DISPATCHES</Text>
        </View>

        {JOURNAL_ENTRIES.map((entry) => (
          <View key={entry.id} style={styles.entryCard}>
            <View style={styles.entryCyanEdge} />

            <View style={styles.entryHeaderRow}>
              <View style={styles.entryCatPill}>
                <Text style={styles.entryCatText}>{entry.category}</Text>
              </View>
              <Text style={styles.entryDate}>{entry.dateStr}</Text>
            </View>

            <Text style={styles.entryTitle}>{entry.title}</Text>
            <Text style={styles.entryTeaser}>{`"${entry.teaser}"`}</Text>
            <Text style={styles.entryBody}>{entry.body}</Text>

            <View style={styles.entryFooter}>
              <Text style={styles.locationText}>📍 {entry.location}</Text>
              <Text style={styles.coordinatesText}>{entry.coordinates}</Text>
            </View>

            <View style={styles.tagsRow}>
              {entry.tags.map((tag, tIdx) => (
                <View key={tIdx} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Historical Aliases Archive */}
        <View style={styles.aliasSection}>
          <View style={styles.aliasHeaderRow}>
            <Text style={styles.aliasSectionTitle}>HISTORICAL ALIASES ARCHIVE</Text>
            <Text style={styles.aliasSubTitle}>TEMPORAL TOPONYMY</Text>
          </View>

          <View style={styles.aliasContainer}>
            {HISTORICAL_ALIASES.map((item, idx) => (
              <View key={idx} style={styles.aliasRow}>
                <View style={styles.aliasLeft}>
                  <Text style={styles.aliasName}>{item.alias}</Text>
                  <Text style={styles.aliasModern}>{item.modern}</Text>
                </View>
                <View style={styles.aliasPeriodBadge}>
                  <Text style={styles.aliasPeriodText}>{item.period}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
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
  editionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
    borderWidth: 1,
    borderColor: '#38E8E1',
  },
  editionText: {
    color: '#38E8E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#6E7687',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  sectionKicker: {
    color: '#38E8E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  entryCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#10131A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1C202B',
    padding: 18,
    position: 'relative',
    overflow: 'hidden',
    gap: 8,
  },
  entryCyanEdge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 3,
    backgroundColor: '#38E8E1',
  },
  entryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryCatPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.4)',
  },
  entryCatText: {
    color: '#38E8E1',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  entryDate: {
    color: '#768094',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  entryTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
    lineHeight: 22,
  },
  entryTeaser: {
    color: '#38E8E1',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    fontStyle: 'italic',
  },
  entryBody: {
    color: '#C6CCD8',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 2,
  },
  entryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#171B24',
    marginTop: 4,
  },
  locationText: {
    color: '#848E9F',
    fontSize: 10.5,
    fontWeight: '600',
  },
  coordinatesText: {
    color: '#38E8E1',
    fontSize: 9.5,
    fontWeight: '700',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  tagPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  tagText: {
    color: '#7E889A',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  aliasSection: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  aliasHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  aliasSectionTitle: {
    color: '#6E7687',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  aliasSubTitle: {
    color: '#38E8E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  aliasContainer: {
    backgroundColor: '#0F1218',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1A1E28',
    padding: 14,
    gap: 12,
  },
  aliasRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#161922',
  },
  aliasLeft: {
    gap: 2,
    flex: 1,
  },
  aliasName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  aliasModern: {
    color: '#7D8798',
    fontSize: 10.5,
  },
  aliasPeriodBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(56, 232, 225, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.25)',
  },
  aliasPeriodText: {
    color: '#38E8E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
