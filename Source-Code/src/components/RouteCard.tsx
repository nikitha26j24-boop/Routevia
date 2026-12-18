import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/theme';
import { SavedRouteEntry, TradeRoute } from '../types/route';
import { RouteTypeBadge } from './RouteTypeBadge';

interface RouteCardProps {
  route: TradeRoute;
  savedEntry?: SavedRouteEntry;
  onPress: () => void;
}

export function RouteCard({ route, savedEntry, onPress }: RouteCardProps) {
  const displayedGoods = route.keyGoodsTraded.slice(0, 4);
  const extraCount = route.keyGoodsTraded.length - displayedGoods.length;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Explore ${route.name}`}
    >
      <View style={styles.topRow}>
        <RouteTypeBadge type={route.type} />
        <View style={styles.statusRow}>
          {savedEntry?.completed ? (
            <View style={styles.completedPill}>
              <MaterialCommunityIcons name="check-circle" size={13} color={COLORS.success} />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          ) : savedEntry ? (
            <View style={styles.savedPill}>
              <MaterialCommunityIcons name="bookmark" size={13} color={COLORS.primary} />
              <Text style={styles.savedText}>Saved</Text>
            </View>
          ) : null}
          <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.textLight} />
        </View>
      </View>

      <Text style={styles.title}>{route.name}</Text>
      <Text style={styles.tagline} numberOfLines={2}>
        {route.tagline}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="clock-time-four-outline" size={14} color={COLORS.primary} />
          <Text style={styles.metaText}>{route.era}</Text>
        </View>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="earth" size={14} color={COLORS.secondaryDark} />
          <Text style={styles.metaText}>{route.regions.join(' • ')}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.goodsHeading}>Primary Goods</Text>
      <View style={styles.goodsWrap}>
        {displayedGoods.map((good) => (
          <View key={good} style={styles.goodChip}>
            <Text style={styles.goodChipText}>{good}</Text>
          </View>
        ))}
        {extraCount > 0 && (
          <View style={styles.extraChip}>
            <Text style={styles.extraChipText}>+{extraCount} more</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.992 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  savedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  completedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.sm + 2,
  },
  goodsHeading: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: COLORS.textLight,
    marginBottom: SPACING.xs + 2,
  },
  goodsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  goodChip: {
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
  },
  goodChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  extraChip: {
    backgroundColor: COLORS.secondarySoft,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
  },
  extraChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondaryDark,
  },
});
