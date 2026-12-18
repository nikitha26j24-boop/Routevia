import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getRouteById } from '../data/routes';
import { ExploreScreen } from '../screens/ExploreScreen';
import { RouteDetailScreen } from '../screens/RouteDetailScreen';
import { CompareScreen } from '../screens/CompareScreen';
import { LearningLogScreen } from '../screens/LearningLogScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { ExploreStackParamList, RootTabParamList } from './types';
import { COLORS } from '../theme/theme';

const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

const HeritageNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
    primary: COLORS.primary,
  },
};

function ExploreStackNavigator() {
  return (
    <ExploreStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.primary,
        headerTitleStyle: { fontWeight: '800', color: COLORS.text, fontSize: 17 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: COLORS.background },
        animation: 'slide_from_right',
      }}
    >
      <ExploreStack.Screen
        name="ExploreHome"
        component={ExploreScreen}
        options={{ headerShown: false }}
      />
      <ExploreStack.Screen
        name="RouteDetail"
        component={RouteDetailScreen}
        options={({ route }) => ({
          title: getRouteById(route.params.routeId)?.name ?? 'Route Details',
          headerBackTitle: 'Explore',
        })}
      />
    </ExploreStack.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer theme={HeritageNavTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textLight,
          tabBarStyle: {
            backgroundColor: COLORS.surface,
            borderTopColor: COLORS.border,
            borderTopWidth: 1,
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11.5,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, size, focused }) => {
            let iconName: keyof typeof MaterialCommunityIcons.glyphMap = 'compass-outline';
            if (route.name === 'ExploreTab') {
              iconName = focused ? 'compass' : 'compass-outline';
            } else if (route.name === 'CompareTab') {
              iconName = 'scale-balance';
            } else if (route.name === 'LearningLogTab') {
              iconName = focused ? 'notebook' : 'notebook-outline';
            } else if (route.name === 'AboutTab') {
              iconName = focused ? 'information' : 'information-outline';
            }
            return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="ExploreTab"
          component={ExploreStackNavigator}
          options={{ title: 'Explore' }}
        />
        <Tab.Screen
          name="CompareTab"
          component={CompareScreen}
          options={{ title: 'Compare' }}
        />
        <Tab.Screen
          name="LearningLogTab"
          component={LearningLogScreen}
          options={{ title: 'Learning Log' }}
        />
        <Tab.Screen
          name="AboutTab"
          component={AboutScreen}
          options={{ title: 'About' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
