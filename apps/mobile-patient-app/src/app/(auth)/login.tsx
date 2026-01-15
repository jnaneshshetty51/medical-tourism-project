/**
 * Patient App - Login Screen
 * Supports Email/Password and Phone/OTP login
 */

import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@store/authStore';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '@services/api/auth';
import { useBiometricAuth } from '@hooks/useBiometricAuth';
import { useTranslation } from 'react-i18next';

type LoginMethod = 'email' | 'phone';

export default function LoginScreen() {
  const { t } = useTranslation();
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('email');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { login, error, clearError, setUser, setToken } = useAuthStore();
  const router = useRouter();
  const { isAvailable, isEnabled, authenticate, getStoredCredentials } = useBiometricAuth();

  // Check for biometric login on mount
  useEffect(() => {
    if (isEnabled && isAvailable) {
      handleBiometricLogin();
    }
  }, []);

  const handleBiometricLogin = async () => {
    const success = await authenticate();
    if (success) {
      const credentials = await getStoredCredentials();
      if (credentials) {
        setEmail(credentials.email);
        setPassword(credentials.password);
        await handleEmailLogin();
      }
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    try {
      // Set mock guest user
      setUser({
        id: 'guest-123',
        email: 'guest@example.com',
        name: 'Guest User',
        role: 'PATIENT',
        emailVerified: new Date(),
        profileCompleted: true,
        preferredLanguage: 'en',
      });
      setToken('guest-token-123');
      router.replace('/(tabs)/journey');
    } catch (err) {
      console.error('Guest login failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^\d{7,15}$/;
    return phoneRegex.test(phone);
  };

  const handleEmailLogin = async () => {
    // Clear previous errors
    setEmailError('');
    setPasswordError('');
    clearError();

    // Validate inputs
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
      router.replace('/(tabs)/journey');
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed. Please check your credentials and try again.';

      // Provide specific error messages
      if (err?.code === 'NETWORK_ERROR' || err?.code === 'CONNECTION_ERROR') {
        Alert.alert(
          'Connection Error',
          'Unable to connect to server. Please check your internet connection and try again.'
        );
      } else if (err?.status === 401) {
        Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
      } else {
        Alert.alert('Login Failed', errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneLogin = async () => {
    setPhoneError('');
    clearError();

    if (!phoneNumber.trim()) {
      setPhoneError('Phone number is required');
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      setPhoneError('Please enter a valid phone number');
      return;
    }

    setIsLoading(true);
    try {
      const fullPhoneNumber = `${countryCode}${phoneNumber}`;

      // Send OTP to phone number
      await authService.sendPhoneOTP({
        phone: fullPhoneNumber,
        type: 'login',
      });

      // Navigate to OTP verification
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { phone: fullPhoneNumber, type: 'login' },
      });
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send OTP. Please try again.';
      setPhoneError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    if (loginMethod === 'email') {
      handleEmailLogin();
    } else {
      handlePhoneLogin();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Medical Tourism</Text>
        <Text style={styles.subtitle}>Patient Portal</Text>
        <Text style={styles.description}>Login to manage your medical cases</Text>

        <View style={styles.methodSelector}>
          <TouchableOpacity
            style={[
              styles.methodButton,
              loginMethod === 'email' && styles.methodButtonActive,
            ]}
            onPress={() => {
              setLoginMethod('email');
              setEmailError('');
              setPhoneError('');
              clearError();
            }}
          >
            <Ionicons
              name="mail"
              size={20}
              color={loginMethod === 'email' ? '#11766e' : '#666'}
            />
            <Text
              style={[
                styles.methodButtonText,
                loginMethod === 'email' && styles.methodButtonTextActive,
              ]}
            >
              Email
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.methodButton,
              loginMethod === 'phone' && styles.methodButtonActive,
            ]}
            onPress={() => {
              setLoginMethod('phone');
              setEmailError('');
              setPhoneError('');
              clearError();
            }}
          >
            <Ionicons
              name="call"
              size={20}
              color={loginMethod === 'phone' ? '#11766e' : '#666'}
            />
            <Text
              style={[
                styles.methodButtonText,
                loginMethod === 'phone' && styles.methodButtonTextActive,
              ]}
            >
              Phone
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          {loginMethod === 'email' ? (
            <>
              <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError('');
                  clearError();
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!isLoading}
              />
              {emailError ? <Text style={styles.error}>{emailError}</Text> : null}

              <Input
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError('');
                  clearError();
                }}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password"
                autoCorrect={false}
                editable={!isLoading}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}

              <TouchableOpacity
                style={styles.forgotPasswordLink}
                onPress={() => router.push('/(auth)/forgot-password')}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.phoneInputContainer}>
                <TouchableOpacity
                  style={styles.countryCodeButton}
                  onPress={() => {
                    Alert.alert('Country Code', 'Country code picker coming soon');
                  }}
                >
                  <Text style={styles.countryCodeText}>{countryCode}</Text>
                  <Ionicons name="chevron-down" size={16} color="#666" />
                </TouchableOpacity>
                <Input
                  label="Phone Number"
                  placeholder="1234567890"
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text.replace(/\D/g, ''));
                    if (phoneError) setPhoneError('');
                    clearError();
                  }}
                  keyboardType="phone-pad"
                  style={styles.phoneInput}
                  containerStyle={styles.phoneInputWrapper}
                  editable={!isLoading}
                />
              </View>
              {phoneError ? <Text style={styles.error}>{phoneError}</Text> : null}
              <Text style={styles.otpHint}>
                We'll send you a verification code via SMS
              </Text>
            </>
          )}

          {error && !emailError && !passwordError && !phoneError && (
            <Text style={styles.error}>{error}</Text>
          )}

          <Button
            title={
              isLoading
                ? loginMethod === 'email'
                  ? t('auth.login') + '...'
                  : t('common.loading')
                : loginMethod === 'email'
                  ? t('auth.login')
                  : 'Send OTP'
            }
            onPress={handleLogin}
            disabled={isLoading}
            loading={isLoading}
          />

          {isAvailable && isEnabled && loginMethod === 'email' && (
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={handleBiometricLogin}
              disabled={isLoading}
            >
              <Ionicons name="finger-print" size={24} color="#007AFF" />
              <Text style={styles.biometricButtonText}>{t('auth.biometricLogin')}</Text>
            </TouchableOpacity>
          )}

          {loginMethod === 'email' && (
            <TouchableOpacity
              style={styles.demoButton}
              onPress={() => {
                setEmail('patient@example.com');
                setPassword('Password123!');
              }}
            >
              <Text style={styles.demoButtonText}>Auto-fill Demo Patient</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/signup-method')}>
            <Text style={styles.linkText}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.guestButton} onPress={handleGuestLogin}>
          <Text style={styles.guestButtonText}>Continue as Guest (Testing)</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    color: '#007AFF',
    marginBottom: 8,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 40,
  },
  methodSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  methodButtonActive: {
    backgroundColor: '#f0f9f8',
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginLeft: 8,
  },
  methodButtonTextActive: {
    color: '#11766e',
  },
  form: {
    width: '100%',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    marginRight: 12,
    minWidth: 80,
  },
  countryCodeText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginRight: 8,
  },
  phoneInputWrapper: {
    flex: 1,
    marginBottom: 0,
  },
  phoneInput: {
    flex: 1,
  },
  otpHint: {
    fontSize: 14,
    color: '#666',
    marginTop: -8,
    marginBottom: 16,
    textAlign: 'center',
  },
  error: {
    color: '#ff3b30',
    marginBottom: 16,
    textAlign: 'center',
    fontSize: 14,
  },
  demoButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#e1f0ff',
    borderRadius: 8,
    alignItems: 'center',
  },
  demoButtonText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },
  forgotPasswordLink: {
    marginTop: 16,
    alignItems: 'flex-end',
  },
  forgotPasswordText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  linkText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  guestButton: {
    marginTop: 20,
    alignItems: 'center',
    padding: 10,
  },
  guestButtonText: {
    color: '#666',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    gap: 8,
  },
  biometricButtonText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
