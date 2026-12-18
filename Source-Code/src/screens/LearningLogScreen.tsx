import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getRouteById } from '../data/routes';
import { useLearningLog } from '../context/LearningLogContext';
import { RouteTypeBadge } from '../components/RouteTypeBadge';
import { RootTabParamList } from '../navigation/types';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/theme';
import { SavedRouteEntry } from '../types/route';

type LogNavProp = BottomTabNavigationProp<RootTabParamList, 'LearningLogTab'>;

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function LearningLogScreen() {
  const navigation = useNavigation<LogNavProp>();
  const {
    savedRoutesList,
    savedComparisons,
    exploredCount,
    completedCount,
    totalRoutes,
    toggleRouteCompleted,
    updateRouteNotes,
    deleteSavedRoute,
    deleteSavedComparison,
  } = useLearningLog();

  const progressRatio = totalRoutes > 0 ? Math.min(1, exploredCount / totalRoutes) : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerBlock}>
          <View style={styles.titleRow}>
            <MaterialCommunityIcons name="notebook-edit-outline" size={24} color={COLORS.primary} />
            <Text style={styles.screenTitle}>Learning Log</Text>
          </View>
          <Text style={styles.screenSubtitle}>
            Your saved historic trade routes, personal study notes, and route comparisons (stored offline).
          </Text>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressLabel}>
              {exploredCount} of {totalRoutes} Routes Explored
            </Text>
            <Text style={styles.progressPercent}>{Math.round(progressRatio * 100)}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressRatio * 100}%` }]} />
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statChip}>
              <MaterialCommunityIcons name="check-circle" size={15} color={COLORS.success} />
              <Text style={styles.statText}>{completedCount} Completed</Text>
            </View>
            <View style={styles.statChip}>
              <MaterialCommunityIcons name="scale-balance" size={15} color={COLORS.secondaryDark} />
              <Text style={styles.statText}>{savedComparisons.length} Comparisons</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="bookmark-outline" size={19} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Saved Routes / Notes</Text>
        </View>

        {savedRoutesList.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="compass-off-outline" size={34} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No routes saved yet</Text>
            <Text style={styles.emptyDesc}>
              Open any route in Explore and tap "Save to Learning Log" to record notes and track completion.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('ExploreTab', { screen: 'ExploreHome' })}
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>Browse Routes</Text>
            </Pressable>
          </View>
        ) : (
          savedRoutesList.map((entry) => (
            <SavedRouteCard
              key={entry.routeId}
              entry={entry}
              onToggleCompleted={() => toggleRouteCompleted(entry.routeId)}
              onSaveNote={(note) => updateRouteNotes(entry.routeId, note)}
              onDelete={() => deleteSavedRoute(entry.routeId)}
              onOpenDetail={() =>
                navigation.navigate('ExploreTab', {
                  screen: 'RouteDetail',
                  params: { routeId: entry.routeId },
                })
              }
            />
          ))
        )}

        <View style={[styles.sectionHeader, { marginTop: SPACING.lg }]}>
          <MaterialCommunityIcons name="compare-horizontal" size={19} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Saved Comparisons</Text>
        </View>

        {savedComparisons.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="scale-balance" size={34} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No comparisons recorded yet</Text>
            <Text style={styles.emptyDesc}>
              Visit the Compare tab to contrast any two trade routes and save your observations.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('CompareTab')}
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>Open Compare</Text>
            </Pressable>
          </View>
        ) : (
          savedComparisons.map((cmp) => {
            const routeA = getRouteById(cmp.routeAId);
            const routeB = getRouteById(cmp.routeBId);
            return (
              <View key={cmp.id} style={styles.comparisonCard}>
                <View style={styles.comparisonHeader}>
                  <View style={styles.comparisonTitleWrap}>
                    <Text style={styles.comparisonTitle}>
                      {routeA?.name ?? cmp.routeAId} vs {routeB?.name ?? cmp.routeBId}
                    </Text>
                    <Text style={styles.timestampText}>Compared {formatDate(cmp.createdAt)}</Text>
                  </View>
                  <Pressable onPress={() => deleteSavedComparison(cmp.id)} hitSlop={8}>
                    <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.danger} />
                  </Pressable>
                </View>

                {cmp.notes ? (
                  <View style={styles.notePreviewBox}>
                    <Text style={styles.notePreviewText}>{cmp.notes}</Text>
                  </View>
                ) : (
                  <Text style={styles.noNotesText}>No comparison notes added.</Text>
                )}

                <Pressable
                  onPress={() =>
                    navigation.navigate('CompareTab', {
                      routeAId: cmp.routeAId,
                      routeBId: cmp.routeBId,
                    })
                  }
                  style={styles.reopenBtn}
                >
                  <MaterialCommunityIcons name="eye-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.reopenBtnText}>View Side-by-Side</Text>
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SavedRouteCard({
  entry,
  onToggleCompleted,
  onSaveNote,
  onDelete,
  onOpenDetail,
}: {
  entry: SavedRouteEntry;
  onToggleCompleted: () => void;
  onSaveNote: (note: string) => Promise<void>;
  onDelete: () => void;
  onOpenDetail: () => void;
}) {
  const route = getRouteById(entry.routeId);
  const [draftNote, setDraftNote] = useState(entry.notes);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  if (!route) return null;

  const hasUnsavedChange = draftNote !== entry.notes;

  const handleSaveNote = async () => {
    await onSaveNote(draftNote);
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 1800);
  };

  return (
    <View style={styles.savedCard}>
      <View style={styles.savedTopRow}>
        <RouteTypeBadge type={route.type} compact />
        <View style={styles.savedTopActions}>
          <Pressable
            onPress={onToggleCompleted}
            style={[styles.statusToggle, entry.completed && styles.statusToggleDone]}
          >
            <MaterialCommunityIcons
              name={entry.completed ? 'check-circle' : 'circle-outline'}
              size={15}
              color={entry.completed ? COLORS.success : COLORS.textMuted}
            />
            <Text
              style={[
                styles.statusToggleText,
                entry.completed && { color: COLORS.success },
              ]}
            >
              {entry.completed ? 'Completed' : 'Mark Completed'}
            </Text>
          </Pressable>
          <Pressable onPress={onDelete} hitSlop={8}>
            <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.danger} />
          </Pressable>
        </View>
      </View>

      <Pressable onPress={onOpenDetail}>
        <Text style={styles.savedRouteTitle}>{route.name}</Text>
      </Pressable>

      <View style={styles.savedMetaRow}>
        <Text style={styles.timestampText}>Saved {formatDate(entry.savedAt)}</Text>
        {typeof entry.quizScore === 'number' && typeof entry.quizTotal === 'number' && (
          <View style={styles.quizBadge}>
            <Text style={styles.quizBadgeText}>
              Quiz: {entry.quizScore}/{entry.quizTotal}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.noteFieldLabel}>Personal Study Notes</Text>
      <TextInput
        style={styles.noteInput}
        placeholder="Write key facts, dates, or takeaways to remember..."
        placeholderTextColor={COLORS.textLight}
        value={draftNote}
        onChangeText={setDraftNote}
        multiline
        textAlignVertical="top"
      />

      <View style={styles.cardFooterRow}>
        <Pressable onPress={onOpenDetail} style={styles.reopenBtn}>
          <MaterialCommunityIcons name="book-open-page-variant-outline" size={16} color={COLORS.primary} />
          <Text style={styles.reopenBtnText}>Open Route</Text>
        </Pressable>

        {(hasUnsavedChange || noteSavedToast) && (
          <Pressable
            onPress={handleSaveNote}
            style={[styles.saveNoteBtn, noteSavedToast && { backgroundColor: COLORS.success }]}
          >
            <MaterialCommunityIcons name="content-save-outline" size={15} color="#FFFFFF" />
            <Text style={styles.saveNoteBtnText}>
              {noteSavedToast ? 'Note Saved' : 'Save Note'}
            </Text>
          </Pressable>
        )}
      </View>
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
  headerBlock: {
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
  },
  screenSubtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textMuted,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  progressLabel: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  progressPercent: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.primary,
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: RADII.pill,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  statText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: SPACING.sm + 2,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  emptyDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  savedCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.subtle,
  },
  savedTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  savedTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
  },
  statusToggleDone: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.success,
  },
  statusToggleText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  savedRouteTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  savedMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  timestampText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  quizBadge: {
    backgroundColor: COLORS.secondarySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  quizBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.secondaryDark,
  },
  noteFieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  noteInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADII.md,
    padding: SPACING.sm + 3,
    minHeight: 70,
    fontSize: 13.5,
    color: COLORS.text,
    marginBottom: SPACING.sm + 2,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  reopenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.primarySoft,
    alignSelf: 'flex-start',
  },
  reopenBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  saveNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.sm,
  },
  saveNoteBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  comparisonCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.subtle,
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  comparisonTitleWrap: {
    flex: 1,
  },
  comparisonTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  notePreviewBox: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.sm,
    padding: SPACING.sm + 3,
    marginBottom: SPACING.sm + 2,
  },
  notePreviewText: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
  },
  noNotesText: {
    fontSize: 12.5,
    fontStyle: 'italic',
    color: COLORS.textLight,
    marginBottom: SPACING.sm + 2,
  },
});
