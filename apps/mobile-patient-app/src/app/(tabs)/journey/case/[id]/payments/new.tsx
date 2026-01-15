/**
 * Patient App - Initiate Payment Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { quotesService } from '@services/api/quotes';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function InitiatePaymentScreen() {
  const { quoteId } = useLocalSearchParams<{ quoteId: string }>();
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<string>('');

  const paymentMethods = [
    { id: 'credit_card', name: 'Credit Card', icon: 'card' },
    { id: 'debit_card', name: 'Debit Card', icon: 'card' },
    { id: 'bank_transfer', name: 'Bank Transfer', icon: 'business' },
    { id: 'paypal', name: 'PayPal', icon: 'wallet' },
  ];

  const initiatePaymentMutation = useMutation({
    mutationFn: (method: string) =>
      quotesService.initiatePayment(quoteId!, { paymentMethod: method }),
    onSuccess: (data: any) => {
      Alert.alert('Success', 'Payment initiated successfully', [
        {
          text: 'OK',
          onPress: () => router.replace(`/(tabs)/payments/${data.payment?.id || ''}`),
        },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to initiate payment');
    },
  });

  const handleSelectMethod = (methodId: string) => {
    setSelectedMethod(methodId);
  };

  const handleContinue = () => {
    if (!selectedMethod) {
      Alert.alert('Error', 'Please select a payment method');
      return;
    }
    initiatePaymentMutation.mutate(selectedMethod);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Initiate Payment</Text>
        <Text style={styles.subtitle}>Select a payment method to proceed</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Methods</Text>
        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.methodCard,
              selectedMethod === method.id && styles.methodCardSelected,
            ]}
            onPress={() => handleSelectMethod(method.id)}
          >
            <Ionicons
              name={method.icon as any}
              size={24}
              color={selectedMethod === method.id ? '#007AFF' : '#666'}
            />
            <Text
              style={[
                styles.methodName,
                selectedMethod === method.id && styles.methodNameSelected,
              ]}
            >
              {method.name}
            </Text>
            {selectedMethod === method.id && (
              <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedMethod && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={!selectedMethod || initiatePaymentMutation.isPending}
        >
          <Text style={styles.continueButtonText}>
            {initiatePaymentMutation.isPending ? 'Processing...' : 'Continue to Payment'}
          </Text>
        </TouchableOpacity>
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    marginBottom: 12,
    gap: 12,
  },
  methodCardSelected: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  methodName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  methodNameSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  actions: {
    padding: 20,
  },
  continueButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#ddd',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
