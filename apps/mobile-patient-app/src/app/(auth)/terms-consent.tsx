/**
 * Patient App - Terms & Medical Consent Screen
 * User must accept terms and medical consent before completing sign-up
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/authStore';

export default function TermsConsentScreen() {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedConsent, setAcceptedConsent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { setUser } = useAuthStore();

  const handleComplete = async () => {
    if (!acceptedTerms || !acceptedConsent) {
      Alert.alert('Required', 'Please accept both Terms of Service and Medical Consent to continue.');
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Save consent acceptance to backend
      // In a real app: await authService.acceptTermsAndConsent({ terms: true, consent: true });
      
      // Mark profile as completed
      // Navigate to dashboard
      Alert.alert(
        'Welcome!',
        'Your account has been created successfully.',
        [
          {
            text: 'Get Started',
            onPress: () => router.replace('/(tabs)/dashboard'),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to complete registration. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="document-text" size={48} color="#11766e" />
          <Text style={styles.title}>Terms & Consent</Text>
          <Text style={styles.subtitle}>Please review and accept to continue</Text>
        </View>

        <ScrollView style={styles.termsContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Terms of Service</Text>
            <Text style={styles.sectionText}>
              By using this application, you agree to our Terms of Service. These terms govern
              your use of our medical tourism platform, including but not limited to:
            </Text>
            <Text style={styles.bulletPoint}>
              • Use of our services for medical consultation and treatment coordination
            </Text>
            <Text style={styles.bulletPoint}>
              • Privacy and data protection policies
            </Text>
            <Text style={styles.bulletPoint}>
              • Payment terms and refund policies
            </Text>
            <Text style={styles.bulletPoint}>
              • Limitation of liability for medical services
            </Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => Linking.openURL('https://example.com/terms')}
            >
              <Text style={styles.linkText}>Read Full Terms of Service</Text>
              <Ionicons name="open-outline" size={16} color="#11766e" />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medical Consent</Text>
            <Text style={styles.sectionText}>
              I understand and consent to the following:
            </Text>
            <Text style={styles.bulletPoint}>
              • Medical consultations and treatments are provided by third-party healthcare providers
            </Text>
            <Text style={styles.bulletPoint}>
              • This platform facilitates connections but does not provide medical services directly
            </Text>
            <Text style={styles.bulletPoint}>
              • I am responsible for verifying credentials of healthcare providers
            </Text>
            <Text style={styles.bulletPoint}>
              • Medical decisions should be made in consultation with qualified healthcare professionals
            </Text>
            <Text style={styles.bulletPoint}>
              • I understand the risks associated with medical tourism and international travel
            </Text>
            <Text style={styles.bulletPoint}>
              • I consent to sharing my medical information with selected healthcare providers
            </Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => Linking.openURL('https://example.com/medical-consent')}
            >
              <Text style={styles.linkText}>Read Full Medical Consent</Text>
              <Ionicons name="open-outline" size={16} color="#11766e" />
            </TouchableOpacity>
          </View>
        </ScrollView>

        <View style={styles.checkboxes}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAcceptedTerms(!acceptedTerms)}
          >
            <View style={[
              styles.checkbox,
              acceptedTerms && styles.checkboxChecked,
            ]}>
              {acceptedTerms && (
                <Ionicons name="checkmark" size={20} color="#fff" />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              I accept the <Text style={styles.checkboxLink}>Terms of Service</Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAcceptedConsent(!acceptedConsent)}
          >
            <View style={[
              styles.checkbox,
              acceptedConsent && styles.checkboxChecked,
            ]}>
              {acceptedConsent && (
                <Ionicons name="checkmark" size={20} color="#fff" />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              I accept the <Text style={styles.checkboxLink}>Medical Consent</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <Button
          title={isLoading ? 'Creating Account...' : 'Complete Registration'}
          onPress={handleComplete}
          disabled={isLoading || !acceptedTerms || !acceptedConsent}
          loading={isLoading}
          style={styles.completeButton}
        />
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
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  termsContainer: {
    maxHeight: 300,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    marginBottom: 8,
    paddingLeft: 8,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  linkText: {
    fontSize: 14,
    color: '#11766e',
    fontWeight: '600',
    marginRight: 4,
  },
  checkboxes: {
    marginBottom: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#11766e',
    borderColor: '#11766e',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  checkboxLink: {
    color: '#11766e',
    fontWeight: '600',
  },
  completeButton: {
    marginTop: 8,
  },
});
