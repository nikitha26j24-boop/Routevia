import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLearningLog } from '../context/LearningLogContext';
import { TRADE_ROUTES } from '../data/routes';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/theme';

const PROJECT_DETAILS = [
  { label: 'App Name', value: 'Routevia – Historic Trade Routes', icon: 'compass-rose' as const },
  { label: 'Domain', value: 'Culture & Heritage', icon: 'bank-outline' as const },
  { label: 'Student Name', value: 'NIKITHA N', icon: 'account-school-outline' as const },
  { label: 'Register Number', value: '2426J1526', icon: 'card-account-details-outline' as const },
  { label: 'Class / Dept', value: 'III B | IT', icon: 'domain' as const },
];

export function AboutScreen() {
  const { exploredCount, savedComparisons, resetLearningLog } = useLearningLog();

  const handleReset = () => {
    Alert.alert(
      'Reset Learning Log',
      'Are you sure you want to clear all saved routes, study notes, and saved comparisons?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            resetLearningLog();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.emblem}>
            <MaterialCommunityIcons name="compass-rose" size={38} color="#FAF6F0" />
          </View>
          <Text style={styles.appTitle}>Routevia</Text>
          <Text style={styles.appSubtitle}>Historic Trade Routes Explorer</Text>
          <View style={styles.domainPill}>
            <Text style={styles.domainPillText}>Culture & Heritage</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Project Information</Text>
          {PROJECT_DETAILS.map((item, idx) => (
            <View
              key={item.label}
              style={[styles.detailRow, idx === PROJECT_DETAILS.length - 1 && { borderBottomWidth: 0 }]}
            >
              <View style={styles.detailIconWrap}>
                <MaterialCommunityIcons name={item.icon} size={18} color={COLORS.primary} />
              </View>
              <View style={styles.detailTextWrap}>
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={styles.detailValue}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Offline Knowledge Vault</Text>
          <Text style={styles.aboutText}>
            Routevia brings scattered history on ancient overland and maritime corridors into a clean,
            offline-first learning companion. Explore curated facts, famous stops timelines, side-by-side
            comparisons, and interactive quizzes without requiring internet access.
          </Text>
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{TRADE_ROUTES.length}</Text>
              <Text style={styles.metricLabel}>Trade Routes</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{exploredCount}</Text>
              <Text style={styles.metricLabel}>Explored</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{savedComparisons.length}</Text>
              <Text style={styles.metricLabel}>Comparisons</Text>
            </View>
          </View>
        </View>

        <Pressable onPress={handleReset} style={styles.resetBtn}>
          <MaterialCommunityIcons name="delete-sweep-outline" size={18} color={COLORS.danger} />
          <Text style={styles.resetBtnText}>Reset Local Learning Log</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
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
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  emblem: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(250, 246, 240, 0.16)',
    borderWidth: 2,
    borderColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FAF6F0',
    letterSpacing: 0.4,
  },
  appSubtitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#F3DFC1',
    marginTop: 2,
    marginBottom: SPACING.sm + 2,
  },
  domainPill: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  domainPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.subtle,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm + 3,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailIconWrap: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTextWrap: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: COLORS.textMuted,
  },
  detailValue: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  aboutText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
  },
  metricLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    marginTop: SPACING.xs,
  },
  resetBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
