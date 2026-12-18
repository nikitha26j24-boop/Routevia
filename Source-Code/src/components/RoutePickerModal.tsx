import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/theme';
import { TradeRoute } from '../types/route';
import { RouteTypeBadge } from './RouteTypeBadge';

interface RoutePickerModalProps {
  label: string;
  routes: TradeRoute[];
  selectedRouteId: string;
  onSelect: (routeId: string) => void;
}

export function RoutePickerModal({
  label,
  routes,
  selectedRouteId,
  onSelect,
}: RoutePickerModalProps) {
  const [visible, setVisible] = useState(false);
  const selectedRoute = routes.find((r) => r.id === selectedRouteId);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        onPress={() => setVisible(true)}
        style={({ pressed }) => [styles.dropdownBtn, pressed && styles.dropdownBtnPressed]}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedRoute?.name ?? 'Select route'}`}
      >
        <View style={styles.dropdownTextWrap}>
          <Text style={styles.dropdownTitle} numberOfLines={1}>
            {selectedRoute?.name ?? 'Select a route'}
          </Text>
          {selectedRoute && (
            <Text style={styles.dropdownSubtitle} numberOfLines={1}>
              {selectedRoute.era} • {selectedRoute.regions.join(', ')}
            </Text>
          )}
        </View>
        <MaterialCommunityIcons name="chevron-down" size={22} color={COLORS.primary} />
      </Pressable>

      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.backdrop}>
          <SafeAreaView style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Choose {label}</Text>
              <Pressable onPress={() => setVisible(false)} hitSlop={10}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
              </Pressable>
            </View>

            <FlatList
              data={routes}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const isSelected = item.id === selectedRouteId;
                return (
                  <Pressable
                    onPress={() => {
                      onSelect(item.id);
                      setVisible(false);
                    }}
                    style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                  >
                    <View style={styles.optionHeader}>
                      <RouteTypeBadge type={item.type} compact />
                      {isSelected && (
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={20}
                          color={COLORS.primary}
                        />
                      )}
                    </View>
                    <Text style={styles.optionName}>{item.name}</Text>
                    <Text style={styles.optionMeta}>
                      {item.era} • {item.regions.join(', ')}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 3,
    gap: SPACING.sm,
    ...SHADOWS.subtle,
  },
  dropdownBtnPressed: {
    backgroundColor: COLORS.surfaceWarm,
  },
  dropdownTextWrap: {
    flex: 1,
  },
  dropdownTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  dropdownSubtitle: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(44, 44, 44, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    maxHeight: '78%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  listContent: {
    padding: SPACING.lg,
    gap: SPACING.sm + 2,
  },
  optionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  optionName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  optionMeta: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
