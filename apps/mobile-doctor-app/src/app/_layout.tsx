// import 'react-native-reanimated';

import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PaperProvider } from 'react-native-paper';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { theme } from '../theme';
import { ComplianceModal } from '../components/ComplianceModal';
import { useNotifications } from '../hooks/useNotifications';
import { startAutoSync } from '../services/syncService';
import '../i18n/config'; // Initialize i18n

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

export default function RootLayout() {
  const { user, isAuthenticated, checkAuth, acceptDisclaimer } = useAuthStore();

  // Initialize push notifications
  useNotifications();

  // Start automatic sync service
  useEffect(() => {
    const syncService = startAutoSync(30000); // Check every 30 seconds
    return () => {
      syncService.stop();
    };
  }, []);
  const [isReady, setIsReady] = useState(false);
  const [showCompliance, setShowCompliance] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        await checkAuth();
      } catch (e) {
        console.error('Auth check failed:', e);
      } finally {
        setIsReady(true);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user && user.role === 'DOCTOR') {
      const hasAccepted = user.hasAcceptedDisclaimer;
      const lastAck = user.lastComplianceAcknowledge;

      const isExpired = lastAck ? (
        (new Date().getTime() - new Date(lastAck).getTime()) > 30 * 24 * 60 * 60 * 1000
      ) : true;

      if (!hasAccepted || isExpired) {
        setShowCompliance(true);
      } else {
        setShowCompliance(false);
      }
    } else {
      setShowCompliance(false);
    }
  }, [isAuthenticated, user]);

  if (!isReady) {
    return null; // Or a splash screen component
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={theme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
          </Stack>
          <ComplianceModal
            isVisible={showCompliance}
            onAccept={() => {
              acceptDisclaimer();
              setShowCompliance(false);
            }}
          />
        </PaperProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
