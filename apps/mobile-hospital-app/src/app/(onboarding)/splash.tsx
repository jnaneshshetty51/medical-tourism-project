/**
 * Hospital App - Splash Screen
 * First screen shown when app opens
 * Displays app logo and trust-oriented tagline, then auto-redirects
 */

import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../store/authStore';
import { theme } from '../../theme';

const SPLASH_DURATION = 2500; // 2.5 seconds (middle of 2-3 seconds range)

export default function SplashScreen() {
  const router = useRouter();
  const { checkAuth } = useAuthStore();
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Start auth check immediately
        const authPromise = checkAuth();
        
        // Always wait for the full splash duration to ensure no skip logic bugs
        await new Promise((resolve) => setTimeout(resolve, SPLASH_DURATION));
        
        // Wait for auth check to complete (if it hasn't already)
        await authPromise;

        // Prevent multiple redirects
        if (hasRedirected) return;
        setHasRedirected(true);

        // Get the latest auth state after checkAuth completes
        const { isAuthenticated } = useAuthStore.getState();
        
        // Redirect based on auth status
        if (isAuthenticated) {
          router.replace('/(tabs)/dashboard');
        } else {
          router.replace('/(auth)/login');
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        // On error, still redirect to login after splash duration
        if (!hasRedirected) {
          setHasRedirected(true);
          router.replace('/(auth)/login');
        }
      }
    };

    initializeApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.tertiary]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.iconWrapper}>
            <Ionicons name="medical" size={80} color="#FFFFFF" />
          </View>
          <Text style={styles.appName}>AstraVeda Global Care</Text>
          <Text style={styles.subtitle}>Hospital Portal</Text>
        </View>
        
        <View style={styles.taglineContainer}>
          <Text style={styles.tagline}>Trusted Healthcare Management</Text>
          <Text style={styles.taglineSubtext}>Your Partner in Medical Excellence</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  iconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  appName: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 8,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  taglineContainer: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 40,
  },
  tagline: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  taglineSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    fontWeight: '400',
    letterSpacing: 0.3,
  },
});
