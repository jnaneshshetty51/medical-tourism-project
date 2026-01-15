/**
 * Patient App - Email Verification Screen
 */

import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import { authService } from '@services/api/auth';

export default function VerifyEmailScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [email, setEmail] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (token) {
      handleVerifyEmail(token);
    }
  }, [token]);

  const handleVerifyEmail = async (verificationToken: string) => {
    setIsLoading(true);
    try {
      await authService.verifyEmail({ token: verificationToken });
      setIsVerified(true);
      Alert.alert(
        'Email Verified',
        'Your email has been successfully verified. You can now log in to your account.',
        [
          {
            text: 'Go to Login',
            onPress: () => router.replace('/(auth)/login'),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Verification Failed', err.message || 'Invalid or expired verification token.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resendVerificationEmail({ email: email.trim() });
      Alert.alert(
        'Verification Email Sent',
        'Please check your email for the verification link.'
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to send verification email.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isVerified) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
          <View style={styles.successContainer}>
            <Text style={styles.successIcon}>✓</Text>
            <Text style={styles.successTitle}>Email Verified!</Text>
            <Text style={styles.successMessage}>
              Your email has been successfully verified. You can now access all features of the
              app.
            </Text>
          </View>
          <Button
            title="Go to Login"
            onPress={() => router.replace('/(auth)/login')}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Verify Your Email</Text>
        <Text style={styles.subtitle}>Almost there!</Text>
        <Text style={styles.description}>
          {token
            ? 'Verifying your email...'
            : 'Please verify your email address to complete your registration.'}
        </Text>

        {!token && (
          <View style={styles.form}>
            <Text style={styles.infoText}>
              If you didn't receive the verification email, enter your email address below and we'll
              send you a new one.
            </Text>

            <Input
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={styles.emailInput}
            />

            <View style={styles.resendContainer}>
              <Button
                title={isLoading ? 'Sending...' : 'Resend Verification Email'}
                onPress={handleResendVerification}
                disabled={isLoading || !email.trim()}
                loading={isLoading}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already verified? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.linkText}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {token && isLoading && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Verifying your email...</Text>
          </View>
        )}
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
  form: {
    width: '100%',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emailInput: {
    marginBottom: 20,
  },
  resendContainer: {
    marginBottom: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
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
  successContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  successIcon: {
    fontSize: 64,
    color: '#34C759',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  successMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
});
