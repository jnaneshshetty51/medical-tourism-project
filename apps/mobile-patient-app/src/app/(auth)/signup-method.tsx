/**
 * Patient App - Sign-Up Method Selection Screen
 * Choose: Phone Number (OTP), Email + Password, or Social Login
 */

import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';

export default function SignUpMethodScreen() {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Choose how you'd like to sign up</Text>
        </View>

        <View style={styles.methodsContainer}>
          <TouchableOpacity
            style={styles.methodCard}
            onPress={() => router.push('/(auth)/signup-phone')}
          >
            <View style={styles.methodIconContainer}>
              <Ionicons name="call" size={32} color="#11766e" />
            </View>
            <Text style={styles.methodTitle}>Phone Number</Text>
            <Text style={styles.methodDescription}>Sign up with OTP verification</Text>
            <Ionicons name="chevron-forward" size={24} color="#999" style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.methodCard}
            onPress={() => router.push('/(auth)/register')}
          >
            <View style={styles.methodIconContainer}>
              <Ionicons name="mail" size={32} color="#11766e" />
            </View>
            <Text style={styles.methodTitle}>Email & Password</Text>
            <Text style={styles.methodDescription}>Sign up with email and create a password</Text>
            <Ionicons name="chevron-forward" size={24} color="#999" style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.methodCard}
            onPress={() => {
              Alert.alert('Google Sign-In', 'This feature is coming soon.');
            }}
          >
            <View style={styles.methodIconContainer}>
              <Ionicons name="logo-google" size={32} color="#11766e" />
            </View>
            <Text style={styles.methodTitle}>Continue with Google</Text>
            <Text style={styles.methodDescription}>Sign up using your Google account</Text>
            <Ionicons name="chevron-forward" size={24} color="#999" style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.methodCard}
            onPress={() => {
              Alert.alert('Apple Sign-In', 'This feature is coming soon.');
            }}
          >
            <View style={styles.methodIconContainer}>
              <Ionicons name="logo-apple" size={32} color="#11766e" />
            </View>
            <Text style={styles.methodTitle}>Continue with Apple</Text>
            <Text style={styles.methodDescription}>Sign up using your Apple ID</Text>
            <Ionicons name="chevron-forward" size={24} color="#999" style={styles.chevron} />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.linkText}>Login</Text>
          </TouchableOpacity>
        </View>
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
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  backButton: {
    marginBottom: 16,
    width: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  methodsContainer: {
    marginBottom: 24,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  methodIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f9f8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  methodTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  methodDescription: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  chevron: {
    marginLeft: 8,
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
    color: '#11766e',
    fontWeight: '600',
  },
});
