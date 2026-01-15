/**
 * Razorpay WebView Component
 * Handles Razorpay payment checkout in a WebView for Expo apps
 */

import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Modal, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

interface RazorpayWebViewProps {
  visible: boolean;
  paymentData: {
    orderId: string;
    amount: number;
    currency: string;
    key: string;
    name: string;
    email: string;
    contact: string;
    signature: string;
    paymentId: string;
  };
  onSuccess: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  onError: (error: Error) => void;
  onClose: () => void;
}

export default function RazorpayWebView({
  visible,
  paymentData,
  onSuccess,
  onError,
  onClose,
}: RazorpayWebViewProps) {
  const webViewRef = useRef<WebView>(null);

  // Generate HTML for Razorpay Checkout
  const generateCheckoutHTML = () => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
          <style>
            body {
              margin: 0;
              padding: 20px;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background: #f5f5f5;
            }
            .container {
              text-align: center;
            }
            .loading {
              color: #666;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Processing Payment...</h2>
            <p class="loading">Please wait while we redirect you to the payment gateway.</p>
          </div>
          <script>
            var options = {
              key: "${paymentData.key}",
              amount: ${paymentData.amount},
              currency: "${paymentData.currency}",
              name: "${paymentData.name}",
              description: "Medical Tourism Payment",
              order_id: "${paymentData.orderId}",
              prefill: {
                email: "${paymentData.email}",
                contact: "${paymentData.contact}",
                name: "${paymentData.name}"
              },
              theme: {
                color: "#007AFF"
              },
              handler: function (response) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'success',
                  data: {
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_signature: response.razorpay_signature
                  }
                }));
              },
              modal: {
                ondismiss: function() {
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'error',
                    error: 'Payment cancelled by user'
                  }));
                }
              }
            };
            
            var rzp = new Razorpay(options);
            rzp.on('payment.failed', function (response) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'error',
                error: response.error.description || 'Payment failed'
              }));
            });
            
            rzp.open();
          </script>
        </body>
      </html>
    `;
  };

  const handleMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      
      if (message.type === 'success') {
        onSuccess(message.data);
      } else if (message.type === 'error') {
        onError(new Error(message.error || 'Payment failed'));
      }
    } catch (error) {
      console.error('Error parsing WebView message:', error);
      onError(new Error('Failed to process payment response'));
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Payment Gateway</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        <WebView
          ref={webViewRef}
          source={{ html: generateCheckoutHTML() }}
          onMessage={handleMessage}
          style={styles.webview}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading payment gateway...</Text>
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});
