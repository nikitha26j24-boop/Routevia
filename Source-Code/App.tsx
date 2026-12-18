import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LearningLogProvider } from './src/context/LearningLogContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <LearningLogProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </LearningLogProvider>
    </SafeAreaProvider>
  );
}
