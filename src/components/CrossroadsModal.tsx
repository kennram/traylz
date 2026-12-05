import React, { useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { CrossroadsConnection } from '@/src/core/graph/types';
import { CATEGORIES } from '@/src/core/graph/cities/dublinSeedGraph';
import {
  TRAILS,
  PEOPLE,
  SupportedCity,
  getTrailCity,
} from '@/src/core/graph/graphEngine';

export interface CrossroadsModalProps {
  visible: boolean;
  connections: CrossroadsConnection[];
  currentTrailId?: string;
  currentTrailTitle?: string;
  isLastStop?: boolean;
  onPivotTrail: (targetTrailId: string) => void;
  onContinueCurrentTrail: () => void;
  onClose: () => void;
}

export default function CrossroadsModal({
  visible,
  connections,
  currentTrailId,
  currentTrailTitle = 'Current Trail',
  isLastStop = false,
  onPivotTrail,
  onContinueCurrentTrail,
  onClose,
}: CrossroadsModalProps) {
  const activeCity: SupportedCity = useMemo(() => {
    const current = TRAILS.find(
      (t) => t.id === currentTrailId || t.title === currentTrailTitle
    );
    return current ? getTrailCity(current) : 'Dublin';
  }, [currentTrailId, currentTrailTitle]);

  const sameCityGraphConnections = useMemo(() => {
    return connections
      .filter((conn) => {
        if (!conn.target_trail) return false;
        return getTrailCity(conn.target_trail) === activeCity;
      })
      .slice(0, 2);
  }, [connections, activeCity]);

  const resolvedCrossroads = useMemo(() => {
    if (sameCityGraphConnections.length > 0) {
      return sameCityGraphConnections.map((conn) => {
        const targetTrail = conn.target_trail!;
        const targetPerson = conn.target_person;
        const title =
          targetTrail.title ||
          (targetPerson ? `${targetPerson.name}` : `Explore ${activeCity}`);
        const category =
          conn.target_category?.title || 'CULTURAL INTERSECTION';

        return {
          trailId: targetTrail.id,
          title,
          category: category.toUpperCase(),
          relation: conn.relation.replace(/_/g, ' '),
          hook_line:
            conn.hook_line ||
            `Discover an intersecting ${activeCity} story waiting nearby.`,
        };
      });
    }

    const localAlternatives = TRAILS.filter(
      (t) =>
        getTrailCity(t) === activeCity &&
        t.id !== currentTrailId &&
        t.title !== currentTrailTitle
    ).slice(0, 2);

    return localAlternatives.map((trail) => {
      const person = PEOPLE.find((p) => p.id === trail.featured_person_id);
      const cat = CATEGORIES.find((c) => c.id === trail.category_id);
      return {
        trailId: trail.id,
        title: trail.title,
        category: (cat?.title || activeCity).toUpperCase(),
        relation: `NEARBY IN ${activeCity.toUpperCase()}`,
        hook_line:
          person?.bio_summary ||
          `Continue exploring ${activeCity} with ${trail.title}.`,
      };
    });
  }, [sameCityGraphConnections, activeCity, currentTrailId, currentTrailTitle]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContainer}>
          {/* Header Bar */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.beaconDot} />
              <Text style={styles.kickerText}>
                {activeCity.toUpperCase()} WAYPOINT
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Close modal"
            >
              <Text style={styles.closeGlyph}>✕</Text>
            </Pressable>
          </View>

          {/* Headline */}
          <Text style={styles.headlineText}>
            {isLastStop ? 'TRAIL COMPLETED' : 'WAYPOINT COMPLETED'}
          </Text>
          <Text style={styles.subheadText}>
            {isLastStop
              ? `You’ve reached the final stop of ${currentTrailTitle}.`
              : `Ready for the next stop on ${currentTrailTitle}, or branch into a nearby story.`}
          </Text>

          {/* PRIMARY ACTION FIRST: CONTINUE CURRENT TRAIL */}
          <Pressable
            onPress={onContinueCurrentTrail}
            style={({ pressed }) => [
              styles.primaryContinueButton,
              pressed && styles.primaryContinueButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              isLastStop ? 'Finish Journey' : `Continue ${currentTrailTitle}`
            }
          >
            <Text style={styles.primaryContinueText}>
              {isLastStop ? 'FINISH JOURNEY' : 'CONTINUE CURRENT TRAIL →'}
            </Text>
          </Pressable>

          {/* SECONDARY OPTIONS UNDERNEATH: CROSSROADS PIVOTS */}
          {resolvedCrossroads.length > 0 && (
            <View style={styles.crossroadsSection}>
              <View style={styles.sectionDividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.sectionDividerLabel}>
                  OR PIVOT NEARBY IN {activeCity.toUpperCase()}
                </Text>
                <View style={styles.dividerLine} />
              </View>

              <ScrollView
                style={styles.cardsScrollView}
                showsVerticalScrollIndicator={false}
              >
                {resolvedCrossroads.map((crossroad, index) => (
                  <View key={index} style={styles.connectionCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.categoryPill}>
                        <Text style={styles.categoryPillText}>
                          {crossroad.category}
                        </Text>
                      </View>
                      <Text style={styles.relationText}>
                        {crossroad.relation}
                      </Text>
                    </View>

                    <Text style={styles.cardTitle}>{crossroad.title}</Text>

                    <Text style={styles.teaserText} numberOfLines={3}>
                      “{crossroad.hook_line}”
                    </Text>

                    <Pressable
                      onPress={() => onPivotTrail(crossroad.trailId)}
                      style={({ pressed }) => [
                        styles.pivotButton,
                        pressed && styles.pivotButtonPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Pivot to ${crossroad.title}`}
                    >
                      <Text style={styles.pivotButtonText}>PIVOT TRAIL →</Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 12, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '88%',
    backgroundColor: '#0E1117',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    padding: 20,
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  beaconDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#38E8E1',
  },
  kickerText: {
    color: '#38E8E1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    opacity: 0.6,
  },
  closeGlyph: {
    color: '#9EABB8',
    fontSize: 13,
    fontWeight: '700',
  },
  headlineText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  subheadText: {
    color: '#9EABB8',
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 16,
  },
  primaryContinueButton: {
    backgroundColor: '#38E8E1',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38E8E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryContinueButtonPressed: {
    opacity: 0.88,
  },
  primaryContinueText: {
    color: '#0A0A0C',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  crossroadsSection: {
    marginTop: 20,
  },
  sectionDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 0.75,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  sectionDividerLabel: {
    color: '#8E95A5',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  cardsScrollView: {
    maxHeight: 280,
  },
  connectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 14,
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    padding: 15,
    marginBottom: 10,
    gap: 8,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  categoryPill: {
    backgroundColor: 'rgba(56, 232, 225, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(56, 232, 225, 0.35)',
  },
  categoryPillText: {
    color: '#38E8E1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  relationText: {
    color: '#8E95A5',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  teaserText: {
    color: '#C6CDD8',
    fontSize: 12.5,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  pivotButton: {
    marginTop: 4,
    backgroundColor: 'rgba(56, 232, 225, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.45)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pivotButtonPressed: {
    backgroundColor: 'rgba(56, 232, 225, 0.22)',
  },
  pivotButtonText: {
    color: '#38E8E1',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
});