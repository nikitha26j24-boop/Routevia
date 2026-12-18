import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addSavedComparison,
  EMPTY_LEARNING_LOG,
  loadLearningLog,
  persistLearningLog,
  removeSavedComparison,
  removeSavedRoute,
  upsertSavedRoute,
} from '../storage/learningLogStorage';
import { TRADE_ROUTES } from '../data/routes';
import { LearningLogState, SavedComparisonEntry, SavedRouteEntry } from '../types/route';

interface LearningLogContextValue {
  isLoaded: boolean;
  savedRoutesMap: Record<string, SavedRouteEntry>;
  savedRoutesList: SavedRouteEntry[];
  savedComparisons: SavedComparisonEntry[];
  exploredCount: number;
  completedCount: number;
  totalRoutes: number;
  saveRoute: (routeId: string) => Promise<void>;
  toggleRouteSaved: (routeId: string) => Promise<boolean>;
  toggleRouteCompleted: (routeId: string) => Promise<void>;
  updateRouteNotes: (routeId: string, notes: string) => Promise<void>;
  recordQuizScore: (routeId: string, score: number, total: number) => Promise<void>;
  deleteSavedRoute: (routeId: string) => Promise<void>;
  saveComparison: (routeAId: string, routeBId: string, notes: string) => Promise<void>;
  deleteSavedComparison: (comparisonId: string) => Promise<void>;
  resetLearningLog: () => Promise<void>;
}

const LearningLogContext = createContext<LearningLogContextValue | undefined>(undefined);

export function LearningLogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearningLogState>(EMPTY_LEARNING_LOG);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadLearningLog().then((loaded) => {
      if (active) {
        setState(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const commitState = useCallback(async (updater: (prev: LearningLogState) => LearningLogState) => {
    setState((prev) => {
      const next = updater(prev);
      persistLearningLog(next).catch((err) => {
        console.warn('Failed to persist learning log:', err);
      });
      return next;
    });
  }, []);

  const saveRoute = useCallback(
    async (routeId: string) => {
      await commitState((prev) => upsertSavedRoute(prev, routeId));
    },
    [commitState]
  );

  const toggleRouteSaved = useCallback(
    async (routeId: string): Promise<boolean> => {
      const alreadySaved = Boolean(state.savedRoutes[routeId]);
      await commitState((prev) =>
        prev.savedRoutes[routeId] ? removeSavedRoute(prev, routeId) : upsertSavedRoute(prev, routeId)
      );
      return !alreadySaved;
    },
    [commitState, state.savedRoutes]
  );

  const toggleRouteCompleted = useCallback(
    async (routeId: string) => {
      await commitState((prev) => {
        const current = prev.savedRoutes[routeId];
        return upsertSavedRoute(prev, routeId, {
          completed: !(current?.completed ?? false),
        });
      });
    },
    [commitState]
  );

  const updateRouteNotes = useCallback(
    async (routeId: string, notes: string) => {
      await commitState((prev) => upsertSavedRoute(prev, routeId, { notes }));
    },
    [commitState]
  );

  const recordQuizScore = useCallback(
    async (routeId: string, score: number, total: number) => {
      await commitState((prev) => {
        if (!prev.savedRoutes[routeId]) {
          return prev;
        }
        return upsertSavedRoute(prev, routeId, { quizScore: score, quizTotal: total });
      });
    },
    [commitState]
  );

  const deleteSavedRoute = useCallback(
    async (routeId: string) => {
      await commitState((prev) => removeSavedRoute(prev, routeId));
    },
    [commitState]
  );

  const saveComparison = useCallback(
    async (routeAId: string, routeBId: string, notes: string) => {
      await commitState((prev) => addSavedComparison(prev, routeAId, routeBId, notes));
    },
    [commitState]
  );

  const deleteSavedComparison = useCallback(
    async (comparisonId: string) => {
      await commitState((prev) => removeSavedComparison(prev, comparisonId));
    },
    [commitState]
  );

  const resetLearningLog = useCallback(async () => {
    await commitState(() => EMPTY_LEARNING_LOG);
  }, [commitState]);

  const savedRoutesList = useMemo(() => {
    return Object.values(state.savedRoutes).sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
    );
  }, [state.savedRoutes]);

  const exploredCount = savedRoutesList.length;
  const completedCount = useMemo(
    () => savedRoutesList.filter((item) => item.completed).length,
    [savedRoutesList]
  );

  const value = useMemo<LearningLogContextValue>(
    () => ({
      isLoaded,
      savedRoutesMap: state.savedRoutes,
      savedRoutesList,
      savedComparisons: state.savedComparisons,
      exploredCount,
      completedCount,
      totalRoutes: TRADE_ROUTES.length,
      saveRoute,
      toggleRouteSaved,
      toggleRouteCompleted,
      updateRouteNotes,
      recordQuizScore,
      deleteSavedRoute,
      saveComparison,
      deleteSavedComparison,
      resetLearningLog,
    }),
    [
      isLoaded,
      state.savedRoutes,
      savedRoutesList,
      state.savedComparisons,
      exploredCount,
      completedCount,
      saveRoute,
      toggleRouteSaved,
      toggleRouteCompleted,
      updateRouteNotes,
      recordQuizScore,
      deleteSavedRoute,
      saveComparison,
      deleteSavedComparison,
      resetLearningLog,
    ]
  );

  return <LearningLogContext.Provider value={value}>{children}</LearningLogContext.Provider>;
}

export function useLearningLog(): LearningLogContextValue {
  const ctx = useContext(LearningLogContext);
  if (!ctx) {
    throw new Error('useLearningLog must be used within a LearningLogProvider');
  }
  return ctx;
}
