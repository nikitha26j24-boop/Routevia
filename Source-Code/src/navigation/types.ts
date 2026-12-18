import { NavigatorScreenParams } from '@react-navigation/native';

export type ExploreStackParamList = {
  ExploreHome: undefined;
  RouteDetail: { routeId: string };
};

export type RootTabParamList = {
  ExploreTab: NavigatorScreenParams<ExploreStackParamList>;
  CompareTab: { routeAId?: string; routeBId?: string } | undefined;
  LearningLogTab: undefined;
  AboutTab: undefined;
};
