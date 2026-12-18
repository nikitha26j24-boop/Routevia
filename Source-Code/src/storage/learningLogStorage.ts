import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LearningLogState,
  SavedComparisonEntry,
  SavedRouteEntry,
} from '../types/route';

export const LEARNING_LOG_STORAGE_KEY = 'routevia_learning_log_v1';

export const EMPTY_LEARNING_LOG: LearningLogState = {
  savedRoutes: {},
  savedComparisons: [],
};

export async function loadLearningLog(): Promise<LearningLogState> {
  try {
    const raw = await AsyncStorage.getItem(LEARNING_LOG_STORAGE_KEY);
    if (!raw) {
      return EMPTY_LEARNING_LOG;
    }
    const parsed = JSON.parse(raw) as Partial<LearningLogState>;
    return {
      savedRoutes: parsed.savedRoutes && typeof parsed.savedRoutes === 'object' ? parsed.savedRoutes : {},
      savedComparisons: Array.isArray(parsed.savedComparisons) ? parsed.savedComparisons : [],
    };
  } catch {
    return EMPTY_LEARNING_LOG;
  }
}

export async function persistLearningLog(state: LearningLogState): Promise<void> {
  await AsyncStorage.setItem(LEARNING_LOG_STORAGE_KEY, JSON.stringify(state));
}

export function upsertSavedRoute(
  state: LearningLogState,
  routeId: string,
  updates?: Partial<Omit<SavedRouteEntry, 'routeId'>>
): LearningLogState {
  const existing = state.savedRoutes[routeId];
  const nextEntry: SavedRouteEntry = {
    routeId,
    savedAt: existing?.savedAt ?? new Date().toISOString(),
    completed: updates?.completed ?? existing?.completed ?? false,
    notes: updates?.notes ?? existing?.notes ?? '',
    quizScore: updates?.quizScore ?? existing?.quizScore,
    quizTotal: updates?.quizTotal ?? existing?.quizTotal,
  };

  return {
    ...state,
    savedRoutes: {
      ...state.savedRoutes,
      [routeId]: nextEntry,
    },
  };
}

export function removeSavedRoute(
  state: LearningLogState,
  routeId: string
): LearningLogState {
  const nextSavedRoutes = { ...state.savedRoutes };
  delete nextSavedRoutes[routeId];
  return {
    ...state,
    savedRoutes: nextSavedRoutes,
  };
}

export function addSavedComparison(
  state: LearningLogState,
  routeAId: string,
  routeBId: string,
  notes: string
): LearningLogState {
  const newComparison: SavedComparisonEntry = {
    id: `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    routeAId,
    routeBId,
    notes: notes.trim(),
    createdAt: new Date().toISOString(),
  };

  return {
    ...state,
    savedComparisons: [newComparison, ...state.savedComparisons],
  };
}

export function removeSavedComparison(
  state: LearningLogState,
  comparisonId: string
): LearningLogState {
  return {
    ...state,
    savedComparisons: state.savedComparisons.filter((item) => item.id !== comparisonId),
  };
}
