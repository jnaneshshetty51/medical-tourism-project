/**
 * Patient App - Payment Details Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, SafeAreaView, ActivityIndicator, Platform } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Linking from 'expo-linking';

import PaymentBreakdown from '@components/payments/PaymentBreakdown';
import PaymentMethodSelector from '@components/payments/PaymentMethodSelector';
import RazorpayWebView from '@components/payments/RazorpayWebView';
import { paymentsService, Payment } from '@services/api/payments';
import { initiatePayment, verifyPayment } from '@utils/paymentHandler';
import { config } from '@config/env';

export default function PaymentDetailScreen() {
  const router = useRouter();
  const { paymentId } = useLocalSearchParams<{ paymentId: string }>();
  const [method, setMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [showRazorpayWebView, setShowRazorpayWebView] = useState(false);
  const [razorpayData, setRazorpayData] = useState<any>(null);

  // Fetch payment data
  const { data: paymentResponse, isLoading, refetch } = useQuery({
    queryKey: ['payment', paymentId],
    queryFn: () => paymentsService.getById(paymentId!),
    enabled: !!paymentId,
  });

  const payment = paymentResponse?.payment;


  const handlePay = async () => {
    if (!payment) {
      Alert.alert('Error', 'Payment information not available');
      return;
    }

    if (payment.status === 'SUCCESS') {
      Alert.alert('Info', 'This payment has already been completed');
      return;
    }

    setProcessing(true);
    try {
      // Map UI method to backend method
      const backendMethod = method === 'card' ? 'credit_card' : method;

      // Initiate payment and get Razorpay order details
      const initiationData = await initiatePayment(payment.id, backendMethod);

      // Store payment data and show Razorpay WebView
      setRazorpayData(initiationData);
      setShowRazorpayWebView(true);
      setProcessing(false);
    } catch (error: any) {
      setProcessing(false);
      Alert.alert('Error', error.message || 'Failed to initiate payment');
    }
  };

  const handleRazorpaySuccess = async (razorpayResponse: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => {
    if (!payment) return;

    setShowRazorpayWebView(false);
    setProcessing(true);

    try {
      // Verify payment with backend
      const verification = await verifyPayment(payment.id, razorpayResponse);

      setProcessing(false);

      if (verification.success) {
        Alert.alert(
          'Success',
          'Payment successful! Your receipt has been generated.',
          [
            {
              text: 'View Invoice',
              onPress: () => handleDownloadReceipt(),
            },
            {
              text: 'OK',
              onPress: () => {
                refetch();
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Payment verification failed');
      }
    } catch (error: any) {
      setProcessing(false);
      Alert.alert('Payment Failed', error.message || 'Transaction verification failed. Please contact support.');
    }
  };

  const handleRazorpayError = (error: Error) => {
    setShowRazorpayWebView(false);
    setProcessing(false);
    Alert.alert('Payment Failed', error.message || 'Transaction failed. Please try again.');
  };

  const handleDownloadReceipt = async () => {
    if (!payment) {
      Alert.alert('Error', 'Payment information not available');
      return;
    }

    if (payment.status !== 'SUCCESS') {
      Alert.alert('Info', 'Invoice is only available for completed payments');
      return;
    }

    try {
      // Get invoice URL - prefer invoice URL from payment, fallback to API endpoint
      const invoiceUrl = payment.invoiceUrl || payment.invoice?.url;
      const baseUrl = config.API_BASE_URL || 'http://localhost:3001';

      // Construct full URL
      const fullUrl = invoiceUrl && invoiceUrl.startsWith('http')
        ? invoiceUrl
        : invoiceUrl
          ? `${baseUrl}${invoiceUrl}`
          : `${baseUrl}/api/patient/payments/${payment.id}/invoice`;

      // Open invoice URL - the browser/PDF viewer will handle it
      const canOpen = await Linking.canOpenURL(fullUrl);
      if (canOpen) {
        await Linking.openURL(fullUrl);
      } else {
        Alert.alert('Error', 'Unable to open invoice. Please try again later.');
      }
    } catch (error: any) {
      console.error('Error downloading invoice:', error);
      Alert.alert('Error', 'Failed to open invoice. Please try again later.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Payment Details' }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading payment details...</Text>
        </View>
      </View>
    );
  }

  if (!payment) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Payment Details' }} />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#FF3B30" />
          <Text style={styles.errorText}>Payment not found</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const paymentData = {
    id: payment.id,
    title: payment.label || payment.type || 'Payment',
    status: payment.status,
    amount: payment.amount,
    currency: payment.currency || 'USD',
    date: new Date(payment.createdAt).toLocaleDateString(),
    invoiceNo: payment.invoiceNumber || payment.invoice?.invoiceNumber || 'N/A',
    breakdown: {
      hospital: payment.amount * 0.9, // Estimate - should come from backend
      platform: payment.amount * 0.05,
      taxes: payment.amount * 0.05,
    },
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Payment Details' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Header Status */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons
              name={paymentData.status === 'COMPLETED' ? "checkmark" : (paymentData.status === 'FAILED' ? "alert" : "time")}
              size={32}
              color={paymentData.status === 'COMPLETED' ? "#34C759" : (paymentData.status === 'FAILED' ? "#FF3B30" : "#FF9500")}
            />
          </View>
          <Text style={styles.amount}>{paymentData.currency} {paymentData.amount.toLocaleString()}</Text>
          <Text style={styles.status}>{paymentData.status}</Text>
          <Text style={styles.title}>{paymentData.title}</Text>
          <Text style={styles.invoice}>Ref: {paymentData.invoiceNo}</Text>
        </View>

        <PaymentBreakdown
          hospitalCharges={paymentData.breakdown.hospital}
          platformFee={paymentData.breakdown.platform}
          taxes={paymentData.breakdown.taxes}
          total={paymentData.amount}
          currency={paymentData.currency}
        />

        {/* If Pending/Failed, show Pay Options */}
        {(paymentData.status === 'PENDING' || paymentData.status === 'FAILED') && (
          <PaymentMethodSelector
            selectedMethod={method}
            onSelect={setMethod}
          />
        )}

      </ScrollView>

      {/* Footer Action */}
      <SafeAreaView style={styles.footer}>
        {(paymentData.status === 'PENDING' || paymentData.status === 'FAILED') ? (
          <TouchableOpacity
            style={[styles.payButton, processing && styles.disabledButton]}
            onPress={handlePay}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.payButtonText}>Pay Now</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.receiptButton} onPress={handleDownloadReceipt}>
            <Ionicons name="download-outline" size={20} color="#007AFF" />
            <Text style={styles.receiptButtonText}>Download Receipt</Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>

      {/* Razorpay WebView Modal */}
      {razorpayData && (
        <RazorpayWebView
          visible={showRazorpayWebView}
          paymentData={razorpayData}
          onSuccess={handleRazorpaySuccess}
          onError={handleRazorpayError}
          onClose={() => {
            setShowRazorpayWebView(false);
            setRazorpayData(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 16,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  amount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  status: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    marginBottom: 8,
    letterSpacing: 1,
  },
  title: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  invoice: {
    fontSize: 12,
    color: '#999',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  payButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledButton: {
    opacity: 0.7,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  receiptButton: {
    backgroundColor: '#eff6ff',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  receiptButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
