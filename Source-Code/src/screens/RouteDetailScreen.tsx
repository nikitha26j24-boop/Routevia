import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getRouteById } from '../data/routes';
import { useLearningLog } from '../context/LearningLogContext';
import { RouteTypeBadge } from '../components/RouteTypeBadge';
import { MiniQuiz } from '../components/MiniQuiz';
import { ExploreStackParamList } from '../navigation/types';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/theme';

type RouteDetailRouteProp = RouteProp<ExploreStackParamList, 'RouteDetail'>;

export function RouteDetailScreen() {
  const routeNav = useRoute<RouteDetailRouteProp>();
  const navigation = useNavigation();
  const { routeId } = routeNav.params;
  const tradeRoute = getRouteById(routeId);

  const {
    savedRoutesMap,
    toggleRouteSaved,
    toggleRouteCompleted,
    saveRoute,
    recordQuizScore,
  } = useLearningLog();

  const [quizFeedbackBanner, setQuizFeedbackBanner] = useState<string | null>(null);

  if (!tradeRoute) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.missingWrap}>
          <MaterialCommunityIcons name="alert-circle-outline" size={42} color={COLORS.primary} />
          <Text style={styles.missingText}>Route not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const savedEntry = savedRoutesMap[tradeRoute.id];
  const isSaved = Boolean(savedEntry);

  const handleSavePress = async () => {
    await toggleRouteSaved(tradeRoute.id);
  };

  const handleQuizComplete = async (score: number, total: number) => {
    await saveRoute(tradeRoute.id);
    await recordQuizScore(tradeRoute.id, score, total);
    setQuizFeedbackBanner(
      `Quiz complete (${score}/${total})! Route & score recorded in your Learning Log.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <RouteTypeBadge type={tradeRoute.type} />
            {savedEntry?.completed && (
              <View style={styles.completedBadge}>
                <MaterialCommunityIcons name="check-circle" size={14} color={COLORS.success} />
                <Text style={styles.completedBadgeText}>Completed</Text>
              </View>
            )}
          </View>
          <Text style={styles.heroTitle}>{tradeRoute.name}</Text>
          <Text style={styles.heroTagline}>{tradeRoute.tagline}</Text>

          <View style={styles.actionRow}>
            <Pressable
              onPress={handleSavePress}
              style={[styles.primaryBtn, isSaved && styles.primaryBtnSaved]}
            >
              <MaterialCommunityIcons
                name={isSaved ? 'bookmark-check' : 'bookmark-plus-outline'}
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.primaryBtnText}>
                {isSaved ? 'Saved in Learning Log' : 'Save to Learning Log'}
              </Text>
            </Pressable>

            {isSaved && (
              <Pressable
                onPress={() => toggleRouteCompleted(tradeRoute.id)}
                style={[
                  styles.completeToggleBtn,
                  savedEntry?.completed && styles.completeToggleBtnActive,
                ]}
              >
                <MaterialCommunityIcons
                  name={savedEntry?.completed ? 'check-decagram' : 'check-circle-outline'}
                  size={18}
                  color={savedEntry?.completed ? COLORS.success : COLORS.primary}
                />
                <Text
                  style={[
                    styles.completeToggleText,
                    savedEntry?.completed && { color: COLORS.success },
                  ]}
                >
                  {savedEntry?.completed ? 'Completed' : 'Mark Done'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.factsGrid}>
          <FactTile icon="clock-outline" label="Historical Era" value={tradeRoute.era} />
          <FactTile icon="map-marker-distance" label="Approx. Distance" value={tradeRoute.distanceApprox} />
          <FactTile icon="earth" label="Regions Covered" value={tradeRoute.regionsCovered} />
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader icon="treasure-chest" title="Key Goods Traded" />
          <View style={styles.chipsWrap}>
            {tradeRoute.keyGoodsTraded.map((good) => (
              <View key={good} style={styles.goodChip}>
                <Text style={styles.goodChipText}>{good}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader icon="timeline-text-outline" title="Famous Stops Timeline" />
          <View style={styles.timeline}>
            {tradeRoute.famousStops.map((stop, index) => {
              const isLast = index === tradeRoute.famousStops.length - 1;
              return (
                <View key={stop.name} style={styles.timelineItem}>
                  <View style={styles.timelineRail}>
                    <View style={styles.timelineDot}>
                      <Text style={styles.timelineDotText}>{index + 1}</Text>
                    </View>
                    {!isLast && <View style={styles.timelineLine} />}
                  </View>
                  <View style={[styles.timelineBody, isLast && { paddingBottom: 0 }]}>
                    <Text style={styles.stopName}>{stop.name}</Text>
                    <Text style={styles.stopLocation}>{stop.location}</Text>
                    <Text style={styles.stopSignificance}>{stop.significance}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader icon="bank-outline" title="Cultural Impact" />
          <Text style={styles.bodyText}>{tradeRoute.culturalImpact}</Text>
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader icon="alert-rhombus-outline" title="Key Challenges" />
          <View style={styles.challengesList}>
            {tradeRoute.challenges.map((challenge) => (
              <View key={challenge} style={styles.challengeItem}>
                <MaterialCommunityIcons
                  name="shield-alert-outline"
                  size={17}
                  color={COLORS.primary}
                />
                <Text style={styles.challengeText}>{challenge}</Text>
              </View>
            ))}
          </View>
        </View>

        <MiniQuiz questions={tradeRoute.quickQuiz} onComplete={handleQuizComplete} />

        {quizFeedbackBanner && (
          <View style={styles.feedbackBanner}>
            <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.success} />
            <Text style={styles.feedbackBannerText}>{quizFeedbackBanner}</Text>
          </View>
        )}

        <Pressable onPress={() => navigation.goBack()} style={styles.backLinkBtn}>
          <MaterialCommunityIcons name="arrow-left" size={17} color={COLORS.primary} />
          <Text style={styles.backLinkText}>Back to Explore</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({
  icon,
  title,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <MaterialCommunityIcons name={icon} size={20} color={COLORS.primary} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function FactTile({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.factTile}>
      <View style={styles.factLabelRow}>
        <MaterialCommunityIcons name={icon} size={15} color={COLORS.secondaryDark} />
        <Text style={styles.factLabel}>{label}</Text>
      </View>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl * 1.5,
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  missingText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  completedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 4,
  },
  heroTagline: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textMuted,
    marginBottom: SPACING.md + 2,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  primaryBtn: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  primaryBtnSaved: {
    backgroundColor: COLORS.secondaryDark,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  completeToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  completeToggleBtnActive: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.success,
  },
  completeToggleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  factsGrid: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  factTile: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SHADOWS.subtle,
  },
  factLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  factLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: COLORS.textMuted,
  },
  factValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 20,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.subtle,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goodChip: {
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.sm + 3,
    paddingVertical: 6,
  },
  goodChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  timeline: {
    paddingLeft: 2,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  timelineRail: {
    width: 28,
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.borderStrong,
    marginVertical: 4,
  },
  timelineBody: {
    flex: 1,
    paddingBottom: SPACING.md + 2,
  },
  stopName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  stopLocation: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 1,
    marginBottom: 4,
  },
  stopSignificance: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textMuted,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.text,
  },
  challengesList: {
    gap: 10,
  },
  challengeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.sm,
    padding: SPACING.sm + 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  challengeText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 19,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.successSoft,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  feedbackBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.success,
  },
  backLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  backLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
