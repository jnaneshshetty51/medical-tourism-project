/**
 * Patient App - Insurance Integration Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface InsuranceProvider {
  id: string;
  name: string;
  logo?: string;
  plans: InsurancePlan[];
}

interface InsurancePlan {
  id: string;
  name: string;
  coverage: string[];
  premium: string;
  deductible: string;
  maxCoverage: string;
}

// Mock insurance providers
const MOCK_PROVIDERS: InsuranceProvider[] = [
  {
    id: '1',
    name: 'Global Health Insurance',
    plans: [
      {
        id: '1-1',
        name: 'Comprehensive Plan',
        coverage: ['Medical Tourism', 'Emergency Care', 'Pre-existing Conditions'],
        premium: '$500/month',
        deductible: '$1,000',
        maxCoverage: '$500,000',
      },
      {
        id: '1-2',
        name: 'Basic Plan',
        coverage: ['Medical Tourism', 'Emergency Care'],
        premium: '$300/month',
        deductible: '$2,500',
        maxCoverage: '$250,000',
      },
    ],
  },
  {
    id: '2',
    name: 'Travel Medical Insurance',
    plans: [
      {
        id: '2-1',
        name: 'Premium Coverage',
        coverage: ['Medical Tourism', 'Emergency Care', 'Repatriation'],
        premium: '$400/month',
        deductible: '$500',
        maxCoverage: '$1,000,000',
      },
    ],
  },
];

export default function InsuranceScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelectPlan = (providerId: string, planId: string) => {
    setSelectedProvider(providerId);
    setSelectedPlan(planId);
  };

  const handleSubmitClaim = () => {
    Alert.alert(
      'Submit Claim',
      'This will open the insurance provider portal to submit your claim.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Portal',
          onPress: () => {
            // In production, open insurance provider portal
            Alert.alert('Info', 'Insurance portal integration coming soon');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Insurance Integration</Text>
        <Text style={styles.subtitle}>Manage your medical insurance coverage</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Providers</Text>
        {MOCK_PROVIDERS.map((provider) => (
          <View key={provider.id} style={styles.providerCard}>
            <View style={styles.providerHeader}>
              <View style={styles.providerLogo}>
                <Ionicons name="shield-checkmark" size={32} color="#007AFF" />
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>{provider.name}</Text>
                <Text style={styles.providerPlans}>{provider.plans.length} plan(s) available</Text>
              </View>
            </View>

            <View style={styles.plansContainer}>
              {provider.plans.map((plan) => (
                <TouchableOpacity
                  key={plan.id}
                  style={[
                    styles.planCard,
                    selectedPlan === plan.id && styles.planCardSelected,
                  ]}
                  onPress={() => handleSelectPlan(provider.id, plan.id)}
                >
                  <View style={styles.planHeader}>
                    <Text style={styles.planName}>{plan.name}</Text>
                    {selectedPlan === plan.id && (
                      <Ionicons name="checkmark-circle" size={24} color="#34C759" />
                    )}
                  </View>
                  <View style={styles.planDetails}>
                    <View style={styles.planDetailRow}>
                      <Ionicons name="cash" size={16} color="#666" />
                      <Text style={styles.planDetailText}>Premium: {plan.premium}</Text>
                    </View>
                    <View style={styles.planDetailRow}>
                      <Ionicons name="document-text" size={16} color="#666" />
                      <Text style={styles.planDetailText}>Deductible: {plan.deductible}</Text>
                    </View>
                    <View style={styles.planDetailRow}>
                      <Ionicons name="shield" size={16} color="#666" />
                      <Text style={styles.planDetailText}>Max Coverage: {plan.maxCoverage}</Text>
                    </View>
                  </View>
                  <View style={styles.coverageContainer}>
                    <Text style={styles.coverageTitle}>Coverage Includes:</Text>
                    {plan.coverage.map((item, index) => (
                      <View key={index} style={styles.coverageItem}>
                        <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                        <Text style={styles.coverageText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </View>

      {selectedPlan && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => {
              Alert.alert('Enroll', 'This will redirect you to the insurance provider enrollment page.');
            }}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Enroll in Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleSubmitClaim}
          >
            <Ionicons name="document-text" size={20} color="#007AFF" />
            <Text style={styles.secondaryButtonText}>Submit Claim</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.infoSection}>
        <Ionicons name="information-circle" size={24} color="#007AFF" />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Need Help?</Text>
          <Text style={styles.infoText}>
            Contact our insurance support team for assistance with enrollment, claims, or coverage questions.
          </Text>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => {
              Alert.alert('Contact', 'Insurance support: insurance@hospenz.com');
            }}
          >
            <Text style={styles.contactButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  providerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  providerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  providerLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f9ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  providerPlans: {
    fontSize: 14,
    color: '#666',
  },
  plansContainer: {
    gap: 12,
  },
  planCard: {
    borderWidth: 2,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 16,
  },
  planCardSelected: {
    borderColor: '#34C759',
    backgroundColor: '#f0fdf4',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  planDetails: {
    marginBottom: 12,
    gap: 8,
  },
  planDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  planDetailText: {
    fontSize: 14,
    color: '#666',
  },
  coverageContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
  coverageTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  coverageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  coverageText: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  infoSection: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    gap: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  contactButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
  contactButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
