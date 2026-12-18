import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatRouteType, getRouteById, TRADE_ROUTES } from '../data/routes';
import { useLearningLog } from '../context/LearningLogContext';
import { RoutePickerModal } from '../components/RoutePickerModal';
import { RootTabParamList } from '../navigation/types';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/theme';
import { TradeRoute } from '../types/route';

type CompareRouteProp = RouteProp<RootTabParamList, 'CompareTab'>;

interface ComparisonRowSpec {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  getValue: (route: TradeRoute) => string;
}

const COMPARISON_ROWS: ComparisonRowSpec[] = [
  {
    label: 'Era',
    icon: 'clock-outline',
    getValue: (r) => r.era,
  },
  {
    label: 'Route Type',
    icon: 'compass-outline',
    getValue: (r) => formatRouteType(r.type),
  },
  {
    label: 'Regions Covered',
    icon: 'earth',
    getValue: (r) => r.regionsCovered,
  },
  {
    label: 'Key Goods',
    icon: 'treasure-chest',
    getValue: (r) => r.keyGoodsTraded.join(', '),
  },
  {
    label: 'Approx. Distance',
    icon: 'map-marker-distance',
    getValue: (r) => r.distanceApprox,
  },
  {
    label: 'Main Challenges',
    icon: 'shield-alert-outline',
    getValue: (r) => r.challenges.map((c) => `• ${c}`).join('\n'),
  },
  {
    label: 'Cultural Impact',
    icon: 'bank-outline',
    getValue: (r) => r.culturalImpact,
  },
];

export function CompareScreen() {
  const navRoute = useRoute<CompareRouteProp>();
  const { saveComparison } = useLearningLog();

  const [routeAId, setRouteAId] = useState(TRADE_ROUTES[0].id);
  const [routeBId, setRouteBId] = useState(TRADE_ROUTES[1].id);
  const [notes, setNotes] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (navRoute.params?.routeAId) {
      setRouteAId(navRoute.params.routeAId);
    }
    if (navRoute.params?.routeBId) {
      setRouteBId(navRoute.params.routeBId);
    }
  }, [navRoute.params?.routeAId, navRoute.params?.routeBId]);

  const routeA = getRouteById(routeAId) ?? TRADE_ROUTES[0];
  const routeB = getRouteById(routeBId) ?? TRADE_ROUTES[1];
  const isSameRoute = routeA.id === routeB.id;

  const handleSwap = () => {
    setRouteAId(routeB.id);
    setRouteBId(routeA.id);
    setSavedNotice(null);
  };

  const handleSaveComparison = async () => {
    await saveComparison(routeA.id, routeB.id, notes);
    setSavedNotice(`Saved "${routeA.name} vs ${routeB.name}" to your Learning Log.`);
    setNotes('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerBlock}>
          <View style={styles.titleRow}>
            <MaterialCommunityIcons name="scale-balance" size={24} color={COLORS.primary} />
            <Text style={styles.screenTitle}>Compare Routes</Text>
          </View>
          <Text style={styles.screenSubtitle}>
            Select any two historic trade networks to inspect their geography, goods, and legacy side-by-side.
          </Text>
        </View>

        <View style={styles.pickerRow}>
          <RoutePickerModal
            label="First Route"
            routes={TRADE_ROUTES}
            selectedRouteId={routeA.id}
            onSelect={(id) => {
              setRouteAId(id);
              setSavedNotice(null);
            }}
          />

          <Pressable
            onPress={handleSwap}
            style={({ pressed }) => [styles.swapBtn, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
            accessibilityLabel="Swap selected routes"
          >
            <MaterialCommunityIcons name="swap-horizontal" size={22} color="#FFFFFF" />
          </Pressable>

          <RoutePickerModal
            label="Second Route"
            routes={TRADE_ROUTES}
            selectedRouteId={routeB.id}
            onSelect={(id) => {
              setRouteBId(id);
              setSavedNotice(null);
            }}
          />
        </View>

        {isSameRoute && (
          <View style={styles.tipBanner}>
            <MaterialCommunityIcons name="information-outline" size={18} color={COLORS.secondaryDark} />
            <Text style={styles.tipText}>
              You selected the same route on both sides. Pick a different second route to contrast them.
            </Text>
          </View>
        )}

        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <View style={styles.tableHeaderCol}>
              <Text style={styles.tableHeaderTag}>Route A</Text>
              <Text style={styles.tableHeaderName}>{routeA.name}</Text>
            </View>
            <View style={styles.headerDivider} />
            <View style={styles.tableHeaderCol}>
              <Text style={styles.tableHeaderTag}>Route B</Text>
              <Text style={styles.tableHeaderName}>{routeB.name}</Text>
            </View>
          </View>

          {COMPARISON_ROWS.map((row, index) => (
            <View
              key={row.label}
              style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
            >
              <View style={styles.rowCategoryHeader}>
                <MaterialCommunityIcons name={row.icon} size={15} color={COLORS.primary} />
                <Text style={styles.rowCategoryLabel}>{row.label}</Text>
              </View>
              <View style={styles.rowColumns}>
                <View style={styles.rowCell}>
                  <Text style={styles.cellText}>{row.getValue(routeA)}</Text>
                </View>
                <View style={styles.cellVerticalDivider} />
                <View style={styles.rowCell}>
                  <Text style={styles.cellText}>{row.getValue(routeB)}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.saveCard}>
          <Text style={styles.saveCardTitle}>Record Comparison Notes</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Add optional study notes (e.g., contrasts in terrain or traded goods)..."
            placeholderTextColor={COLORS.textLight}
            value={notes}
            onChangeText={(text) => {
              setNotes(text);
              if (savedNotice) setSavedNotice(null);
            }}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
          <Pressable
            onPress={handleSaveComparison}
            style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }]}
          >
            <MaterialCommunityIcons name="bookmark-multiple" size={19} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Save This Comparison</Text>
          </Pressable>

          {savedNotice && (
            <View style={styles.savedNoticeBox}>
              <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.success} />
              <Text style={styles.savedNoticeText}>{savedNotice}</Text>
            </View>
          )}
        </View>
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
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  swapBtn: {
    width: 40,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    ...SHADOWS.subtle,
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.secondarySoft,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  tipText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.text,
  },
  tableCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  tableHeaderCol: {
    flex: 1,
  },
  headerDivider: {
    width: 1,
    height: '100%',
    backgroundColor: 'rgba(250, 246, 240, 0.28)',
    marginHorizontal: SPACING.sm,
  },
  tableHeaderTag: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: '#F3DFC1',
  },
  tableHeaderName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  tableRow: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tableRowAlt: {
    backgroundColor: COLORS.surfaceTint,
  },
  rowCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  rowCategoryLabel: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: COLORS.primary,
  },
  rowColumns: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  rowCell: {
    flex: 1,
  },
  cellVerticalDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.sm,
  },
  cellText: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
  },
  saveCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.subtle,
  },
  saveCardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  notesInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADII.md,
    padding: SPACING.md,
    minHeight: 82,
    fontSize: 13.5,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
  },
  saveBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  savedNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADII.sm,
    padding: SPACING.sm + 2,
    marginTop: SPACING.md,
  },
  savedNoticeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.success,
  },
});
