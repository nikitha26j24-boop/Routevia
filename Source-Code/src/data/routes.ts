import routesData from './routes.json';
import { FilterOption, TradeRoute } from '../types/route';

export const TRADE_ROUTES: TradeRoute[] = routesData as TradeRoute[];

export const FILTER_OPTIONS: FilterOption[] = [
  'All',
  'Land',
  'Maritime',
  'Asia',
  'Europe',
  'Africa',
];

export function getRouteById(id: string): TradeRoute | undefined {
  return TRADE_ROUTES.find((route) => route.id === id);
}

export function formatRouteType(type: TradeRoute['type']): string {
  return type === 'Both' ? 'Land & Maritime' : type;
}

export function filterRoutes(
  routes: TradeRoute[],
  query: string,
  selectedFilter: FilterOption
): TradeRoute[] {
  const normalizedQuery = query.trim().toLowerCase();

  return routes.filter((route) => {
    const matchesFilter = (() => {
      if (selectedFilter === 'All') return true;
      if (selectedFilter === 'Land') {
        return route.type === 'Land' || route.type === 'Both';
      }
      if (selectedFilter === 'Maritime') {
        return route.type === 'Maritime' || route.type === 'Both';
      }
      return route.regions.includes(selectedFilter);
    })();

    if (!matchesFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableText = [
      route.name,
      route.tagline,
      route.era,
      route.regionsCovered,
      ...route.regions,
      ...route.keyGoodsTraded,
      ...route.famousStops.map((stop) => `${stop.name} ${stop.location}`),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}
