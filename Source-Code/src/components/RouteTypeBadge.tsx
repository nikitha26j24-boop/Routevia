import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatRouteType } from '../data/routes';
import { COLORS, RADII, SPACING } from '../theme/theme';
import { RouteType } from '../types/route';

interface RouteTypeBadgeProps {
  type: RouteType;
  compact?: boolean;
}

export function RouteTypeBadge({ type, compact = false }: RouteTypeBadgeProps) {
  const config = (() => {
    if (type === 'Maritime') {
      return {
        bg: COLORS.maritimeSoft,
        fg: COLORS.maritime,
        icon: 'sail-boat' as const,
      };
    }
    if (type === 'Both') {
      return {
        bg: COLORS.secondarySoft,
        fg: COLORS.secondaryDark,
        icon: 'compass-rose' as const,
      };
    }
    return {
      bg: COLORS.landSoft,
      fg: COLORS.land,
      icon: 'map-marker-path' as const,
    };
  })();

  return (
    <View style={[styles.badge, compact && styles.badgeCompact, { backgroundColor: config.bg }]}>
      <MaterialCommunityIcons name={config.icon} size={compact ? 13 : 14} color={config.fg} />
      <Text style={[styles.label, compact && styles.labelCompact, { color: config.fg }]}>
        {formatRouteType(type)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    alignSelf: 'flex-start',
  },
  badgeCompact: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 11,
  },
});
