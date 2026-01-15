/**
 * Patient App - Splash Screen
 * First screen shown when app opens
 */

import { useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const SPLASH_DURATION = 2000; // 2 seconds
const HAS_SEEN_ONBOARDING_KEY = 'has_seen_onboarding';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        // Wait for splash duration
        await new Promise((resolve) => setTimeout(resolve, SPLASH_DURATION));

        // Check if user has seen onboarding
        const hasSeenOnboarding = await AsyncStorage.getItem(HAS_SEEN_ONBOARDING_KEY);
        
        if (!hasSeenOnboarding) {
          // First time user - go to language selection
          router.replace('/(onboarding)/language');
        } else {
          // Returning user - check auth status
          router.replace('/');
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        router.replace('/(onboarding)/language');
      }
    };

    checkOnboardingStatus();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Ionicons name="medical" size={80} color="#11766e" />
        <Text style={styles.appName}>Hospenz</Text>
        <Text style={styles.tagline}>Medical Tourism</Text>
      </View>
      <ActivityIndicator size="large" color="#11766e" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#11766e',
    marginTop: 20,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    fontWeight: '500',
  },
  loader: {
    marginTop: 40,
  },
});
