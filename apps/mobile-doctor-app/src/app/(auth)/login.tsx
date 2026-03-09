/**
 * Doctor App - Login Screen
 */

import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, TouchableOpacity, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { config } from '../../config/env';
import { Input } from '@medical-tourism-project/mobile-shared';
import {
  checkBiometricAvailability,
  authenticateWithBiometrics,
  isBiometricEnabled,
  getBiometricCredentials
} from '../../lib/biometric';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, useTheme } from 'react-native-paper';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<{ name: string; type: string } | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const { login, error, clearError } = useAuthStore();
  const router = useRouter();
  const theme = useTheme();

  useEffect(() => {
    checkBiometric();
  }, []);

  const checkBiometric = async () => {
    const availability = await checkBiometricAvailability();
    setBiometricAvailable(availability.available);
    if (availability.available) {
      setBiometricType({ name: availability.name, type: availability.type });
      const enabled = await isBiometricEnabled();
      setBiometricEnabled(enabled);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = async () => {
    setEmailError('');
    setPasswordError('');
    clearError();

    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }

    if (!validateEmail(email.trim())) {
      setEmailError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setPasswordError('Password is required');
      return;
    }

    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed. Please check your credentials and try again.';
      if (err?.code === 'NETWORK_ERROR' || err?.code === 'CONNECTION_ERROR' || err?.code === 'TIMEOUT_ERROR') {
          Alert.alert(
          'Connection Error',
          `Unable to connect to server at ${config.API_BASE_URL}.\n\n` +
          'Please ensure:\n' +
          '1. The backend server is running\n' +
          '2. Using correct API URL (e.g., http://192.168.1.X:3001)',
          [{ text: 'OK' }]
        );
      } else if (err?.status === 401) {
        Alert.alert('Login Failed', 'Invalid email or password.');
      } else {
        Alert.alert('Login Failed', errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!biometricAvailable || !biometricEnabled) return;

    try {
      const authenticated = await authenticateWithBiometrics(
        `Use ${biometricType?.name} to login`
      );

      if (!authenticated) return;

      const credentials = await getBiometricCredentials();
      if (!credentials) {
        Alert.alert('Error', 'Biometric credentials not found.');
        return;
      }

      setIsLoading(true);
      await login({
        email: credentials.email,
        password: credentials.password,
      });
      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      Alert.alert('Biometric Login Failed', err?.message || 'Failed to authenticate');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.tertiary]} // Astra Blue to Teal gradient
      style={styles.background}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="medical" size={48} color={theme.colors.primary} />
            </View>
            <Text style={[styles.title, { color: '#fff' }]}>Medical Tourism</Text>
            <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.9)' }]}>Doctor Portal</Text>
          </View>

          <View style={[styles.glassContainer, { shadowColor: theme.colors.shadow }]}>
            <Text style={[styles.welcomeText, { color: theme.colors.onSurface }]}>Welcome Back</Text>
            <Text style={styles.instructionText}>Sign in to access your dashboard</Text>

            <View style={styles.form}>
              <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={(text: string) => {
                  setEmail(text);
                  if (emailError) setEmailError('');
                  clearError();
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!isLoading}
              // Custom style passed to shared component if supported, or wrapped
              />
              {emailError ? <Text style={styles.error}>{emailError}</Text> : null}

              <Input
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text: string) => {
                  setPassword(text);
                  if (passwordError) setPasswordError('');
                  clearError();
                }}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                editable={!isLoading}
              />
              {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}

              {error && !emailError && !passwordError && <Text style={styles.error}>{error}</Text>}

              <Button
                mode="contained"
                onPress={handleLogin}
                loading={isLoading}
                disabled={isLoading}
                style={[styles.loginButton, { backgroundColor: theme.colors.primary }]}
                contentStyle={{ height: 48 }}
                labelStyle={{ fontSize: 16, fontWeight: 'bold' }}
              >
                Sign In
              </Button>

              {biometricAvailable && biometricEnabled && (
                <TouchableOpacity
                  style={[styles.biometricButton, { borderColor: theme.colors.primary }]}
                  onPress={handleBiometricLogin}
                  disabled={isLoading}
                >
                  <Ionicons
                    name={biometricType?.type === 'facial' ? 'scan' : 'finger-print'}
                    size={24}
                    color={theme.colors.primary}
                  />
                  <Text style={[styles.biometricText, { color: theme.colors.primary }]}>
                    Login with {biometricType?.name}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 4,
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 24,
    padding: 24,
    elevation: 4,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  form: {
    width: '100%',
  },
  error: {
    color: '#B00020',
    marginBottom: 12,
    fontSize: 12,
    marginLeft: 4,
  },
  loginButton: {
    marginTop: 16,
    borderRadius: 12,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'transparent',
    gap: 8,
  },
  biometricText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
