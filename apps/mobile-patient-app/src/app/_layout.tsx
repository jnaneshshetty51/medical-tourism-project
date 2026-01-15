/**
 * Patient App Root Layout
 * Sets up navigation and providers
 */

import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@store/authStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PaperProvider } from 'react-native-paper';
import { ThemeProvider, useTheme } from '@contexts/ThemeContext';
import { usePushNotifications } from '@hooks/usePushNotifications';
import '../i18n'; // Initialize i18n

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function RootLayout() {
  const { isAuthenticated, checkAuth, isLoading } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();
  
  // Initialize push notifications
  usePushNotifications();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    // Wait for auth check to complete (optional: add loading step/spinner)
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    // Redirect logic
    if (isAuthenticated && inAuthGroup) {
      // If user is signed in and trying to access auth pages, redirect to dashboard
      console.log('User is authenticated, redirecting to dashboard');
      router.replace('/(tabs)/journey');
    } else if (!isAuthenticated && inTabsGroup) {
      // If user is not signed in and trying to access protected pages, redirect to login
      console.log('User is NOT authenticated, redirecting to login');
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, segments, isLoading]);

  return (
    <ThemeProvider>
      <AppContent queryClient={queryClient} />
    </ThemeProvider>
  );
}

function AppContent({ queryClient }: { queryClient: QueryClient }) {
  const { theme } = useTheme();
  
  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={theme}>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </PaperProvider>
    </QueryClientProvider>
  );
}
