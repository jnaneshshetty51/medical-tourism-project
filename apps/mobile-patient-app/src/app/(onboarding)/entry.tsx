/**
 * Patient App - Entry Point Screen
 * Choose: Sign Up, Login, or Continue as Guest
 */

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';

export default function EntryScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="medical" size={64} color="#11766e" />
        <Text style={styles.title}>Welcome to Hospenz</Text>
        <Text style={styles.subtitle}>Your Medical Tourism Partner</Text>
      </View>

      <View style={styles.content}>
        <Button
          title="Sign Up"
          onPress={() => router.push('/(auth)/signup-method')}
          style={styles.primaryButton}
        />

        <Button
          title="Login"
          onPress={() => router.push('/(auth)/login')}
          variant="secondary"
          style={styles.secondaryButton}
        />

        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => router.push('/(tabs)/dashboard')}
        >
          <Text style={styles.guestButtonText}>Continue as Guest</Text>
          <Text style={styles.guestButtonSubtext}>Limited access to features</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  content: {
    width: '100%',
  },
  primaryButton: {
    marginBottom: 16,
  },
  secondaryButton: {
    marginBottom: 16,
  },
  guestButton: {
    alignItems: 'center',
    padding: 16,
    marginTop: 8,
  },
  guestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11766e',
  },
  guestButtonSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  footer: {
    marginTop: 40,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
  },
});
