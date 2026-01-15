/**
 * Payment Handler Utility
 * Handles Razorpay payment processing for React Native/Expo
 */

import { paymentsService, PaymentInitiationResponse } from '@services/api/payments';

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface PaymentVerificationResponse {
  success: boolean;
  payment: any;
  invoice?: {
    id: string;
    invoiceNumber: string;
    url: string;
  };
  message?: string;
}

/**
 * Initiate payment and get Razorpay order details
 * This should be called before opening the Razorpay WebView
 */
export async function initiatePayment(
  paymentId: string,
  paymentMethod: string,
  partialAmount?: number
): Promise<PaymentInitiationResponse> {
  try {
    const initiationData = await paymentsService.initiatePayment(paymentId, {
      method: paymentMethod,
      partialAmount,
    });
    return initiationData;
  } catch (error: any) {
    console.error('Error initiating payment:', error);
    throw new Error(error.message || 'Failed to initiate payment');
  }
}

/**
 * Verify payment after Razorpay processing
 */
export async function verifyPayment(
  paymentId: string,
  razorpayResponse: RazorpayResponse
): Promise<PaymentVerificationResponse> {
  try {
    const verification = await paymentsService.verifyPayment({
      paymentId,
      razorpay_order_id: razorpayResponse.razorpay_order_id,
      razorpay_payment_id: razorpayResponse.razorpay_payment_id,
      razorpay_signature: razorpayResponse.razorpay_signature,
    });

    return verification;
  } catch (error: any) {
    console.error('Error verifying payment:', error);
    throw new Error(error.message || 'Payment verification failed');
  }
}
