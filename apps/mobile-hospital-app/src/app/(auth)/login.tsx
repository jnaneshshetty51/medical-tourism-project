/**
 * Hospital App - Premium Login Screen
 */

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  TextInput,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import {
  checkBiometricAvailability,
  authenticateWithBiometrics,
  isBiometricEnabled,
  enableBiometric,
  getBiometricCredentials,
} from '../../lib/biometric';
import { Ionicons } from '@expo/vector-icons';
import { theme, spacing, shadows } from '../../theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, useTheme } from 'react-native-paper';

interface Hospital {
  id: string;
  name: string;
}

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const paperTheme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<{ name: string; type: string } | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [showHospitalPicker, setShowHospitalPicker] = useState(false);
  const { login, error, clearError } = useAuthStore();
  const router = useRouter();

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

    setIsLoading(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });

      if (rememberMe && biometricAvailable && !biometricEnabled) {
        try {
          await enableBiometric(email.trim().toLowerCase(), password);
          setBiometricEnabled(true);
        } catch (err) {
          console.error('Failed to enable biometric:', err);
        }
      }

      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed. Please check your credentials.';
      if (err?.code === 'NETWORK_ERROR') {
        Alert.alert('Connection Error', 'Please check your internet connection.');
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

  const handleQuickLogin = async () => {
    setIsLoading(true);
    clearError();
    try {
      // Use test credentials for quick login (Hospital test user)
      await login({
        email: 'hospital1@test.com',
        password: 'hospital123',
      });
      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      const errorMessage = err?.message || 'Quick login failed. Please try regular login.';
      if (err?.code === 'NETWORK_ERROR') {
        Alert.alert('Connection Error', 'Please check your internet connection.');
      } else {
        Alert.alert('Quick Login Failed', errorMessage + '\n\nMake sure test users are created:\nnpx tsx scripts/create-test-users-comprehensive.ts');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.tertiary]} // Hospenz Blue to Teal gradient
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Surface style={styles.iconContainer} elevation={4}>
              <Ionicons name="medical" size={48} color={theme.colors.primary} />
            </Surface>
            <Text style={styles.title}>Hospenz</Text>
            <Text style={styles.subtitle}>Hospital Portal</Text>
            <Text style={styles.description}>Manage your hospital with ease</Text>
          </View>

          <Surface style={styles.formContainer} elevation={2}>
            {/* Hospital Selection */}
            {hospitals.length > 1 && (
              <View style={styles.hospitalSelector}>
                <Text style={styles.label}>Select Hospital</Text>
                <TouchableOpacity
                  style={styles.hospitalPicker}
                  onPress={() => setShowHospitalPicker(true)}
                >
                  <Text style={styles.hospitalPickerText}>
                    {selectedHospital ? selectedHospital.name : 'Select a hospital'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.onSurface} />
                </TouchableOpacity>
              </View>
            )}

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
              style={styles.input}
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
              style={styles.input}
              onSubmitEditing={handleLogin}
            />
            {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}
            {error && !emailError && !passwordError && <Text style={styles.error}>{error}</Text>}

            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberMeRow}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text style={styles.rememberMeText}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setShowForgotPassword(true)}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <Text style={styles.submitButtonText}>Logging in...</Text>
              ) : (
                <Text style={styles.submitButtonText}>Sign In</Text>
              )}
            </TouchableOpacity>

            {biometricAvailable && biometricEnabled && (
              <TouchableOpacity
                style={styles.biometricButton}
                onPress={handleBiometricLogin}
                disabled={isLoading}
              >
                <Ionicons
                  name={biometricType?.type === 'facial' ? 'scan' : 'finger-print'}
                  size={24}
                  color={theme.colors.primary}
                />
                <Text style={styles.biometricText}>Login with {biometricType?.name}</Text>
              </TouchableOpacity>
            )}

            {/* Quick Login Button for Testing */}
            <TouchableOpacity
              style={styles.quickLoginButton}
              onPress={handleQuickLogin}
              disabled={isLoading}
            >
              <Ionicons name="flash" size={20} color="#fff" />
              <Text style={styles.quickLoginText}>Quick Login (Test)</Text>
            </TouchableOpacity>
          </Surface>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal
        visible={showForgotPassword}
        transparent
        animationType="fade"
        onRequestClose={() => setShowForgotPassword(false)}
      >
        <View style={styles.modalOverlay}>
          <Surface style={styles.modalContent} elevation={5}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reset Password</Text>
              <TouchableOpacity onPress={() => setShowForgotPassword(false)}>
                <Ionicons name="close" size={24} color={theme.colors.onSurface} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalDescription}>
              Enter your email address and we'll send you instructions.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter your email"
              value={forgotPasswordEmail}
              onChangeText={setForgotPasswordEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => {
                Alert.alert('Coming Soon', 'Password reset flow not implemented yet.');
                setShowForgotPassword(false);
              }}
            >
              <Text style={styles.submitButtonText}>Send Reset Link</Text>
            </TouchableOpacity>
          </Surface>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.l,
    paddingTop: 60,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: 'white', // Contrast against gradient
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  formContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)', // Glassmorphism-ish
    borderRadius: 20,
    padding: spacing.xl,
    alignItems: 'stretch',
  },
  input: {
    marginBottom: spacing.m,
    backgroundColor: 'white',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: spacing.xs,
  },
  hospitalSelector: {
    marginBottom: spacing.m,
  },
  hospitalPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: spacing.m,
    backgroundColor: 'white',
  },
  hospitalPickerText: {
    fontSize: 16,
    color: '#333',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.l,
    marginTop: spacing.s,
  },
  rememberMeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderRadius: 4,
    marginRight: spacing.s,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
  },
  rememberMeText: {
    fontSize: 14,
    color: '#666',
  },
  forgotPasswordText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: spacing.m,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.m,
    gap: spacing.s,
  },
  biometricText: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  quickLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f7b32b', // Gold/amber color for test button
    paddingVertical: 12,
    paddingHorizontal: spacing.m,
    borderRadius: 12,
    marginTop: spacing.m,
    gap: spacing.xs,
    shadowColor: '#f7b32b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  quickLoginText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  error: {
    color: theme.colors.error,
    fontSize: 12,
    marginBottom: spacing.s,
    marginLeft: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.l,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.l,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: spacing.l,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: spacing.m,
    fontSize: 16,
    marginBottom: spacing.l,
  },
});
