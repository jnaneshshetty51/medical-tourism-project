/**
 * Patient App Root Index
 * Handles first-time user flow and redirects based on auth status
 */

import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HAS_SEEN_ONBOARDING_KEY = 'has_seen_onboarding';

export default function Index() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        // Check auth status
        await checkAuth();
        
        // Check onboarding status
        const seen = await AsyncStorage.getItem(HAS_SEEN_ONBOARDING_KEY);
        setHasSeenOnboarding(!!seen);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setCheckingOnboarding(false);
      }
    };

    initialize();
  }, []);

  if (isLoading || checkingOnboarding) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // First-time user - show onboarding
  if (!hasSeenOnboarding) {
    return <Redirect href="/(onboarding)/splash" />;
  }

  // Authenticated user - go to dashboard
  if (isAuthenticated) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  // Not authenticated - go to entry point
  return <Redirect href="/(onboarding)/entry" />;
}
