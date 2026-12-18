export type RouteType = 'Land' | 'Maritime' | 'Both';

export type RegionTag = 'Asia' | 'Europe' | 'Africa';

export type FilterOption = 'All' | 'Land' | 'Maritime' | RegionTag;

export interface FamousStop {
  name: string;
  location: string;
  significance: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TradeRoute {
  id: string;
  name: string;
  tagline: string;
  era: string;
  type: RouteType;
  regions: RegionTag[];
  regionsCovered: string;
  distanceApprox: string;
  keyGoodsTraded: string[];
  culturalImpact: string;
  challenges: string[];
  famousStops: FamousStop[];
  quickQuiz: QuizQuestion[];
}

export interface SavedRouteEntry {
  routeId: string;
  savedAt: string;
  completed: boolean;
  notes: string;
  quizScore?: number;
  quizTotal?: number;
}

export interface SavedComparisonEntry {
  id: string;
  routeAId: string;
  routeBId: string;
  notes: string;
  createdAt: string;
}

export interface LearningLogState {
  savedRoutes: Record<string, SavedRouteEntry>;
  savedComparisons: SavedComparisonEntry[];
}
