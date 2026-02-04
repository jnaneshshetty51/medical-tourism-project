'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface CheckoutButtonProps {
    amount: number;
    currency?: string;
    caseId: string;
    description?: string;
    metadata?: Record<string, any>;
    onSuccess?: (paymentId: string) => void;
    onError?: (error: any) => void;
}

export default function CheckoutButton({
    amount,
    currency = 'USD',
    caseId,
    description = 'Medical Treatment Payment',
    metadata = {},
    onSuccess,
    onError
}: CheckoutButtonProps) {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        try {
            setLoading(true);

            // 1. Create Order via Proxy to Express Backend
            const response = await fetch('/api/finance/razorpay/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount,
                    currency,
                    caseId,
                    receipt: `rcpt_${Date.now()}`,
                    notes: {
                        ...metadata,
                        caseId,
                        patientId: session?.user?.id
                    }
                }),
            });

            const order = await response.json();

            if (!response.ok) {
                throw new Error(order.error || 'Failed to create payment order');
            }

            // 2. Load Razorpay (Dynamically or assuming usage of Script in Layout)
            // Ideally use a useRazorpay hook or load script here
            // distinct checking for window.Razorpay
            if (typeof window === 'undefined' || !(window as any).Razorpay) {
                // Dynamically load script if not present
                await new Promise((resolve) => {
                    const script = document.createElement('script');
                    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                    script.onload = resolve;
                    document.body.appendChild(script);
                });
            }

            // 3. Open Razorpay
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: 'AstraVeda Global Care',
                description: description,
                order_id: order.id,
                // image: '/images/logo.png',
                handler: async function (response: any) {
                    // Verify Payment via Proxy
                    try {
                        const verifyRes = await fetch('/api/finance/razorpay/verify', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            }),
                        });

                        const verifyData = await verifyRes.json();
                        if (verifyData.status === 'success') {
                            onSuccess?.(response.razorpay_payment_id);
                        } else {
                            throw new Error('Payment verification failed');
                        }
                    } catch (err) {
                        onError?.(err);
                    }
                },
                prefill: {
                    name: session?.user?.name,
                    email: session?.user?.email,
                },
                theme: {
                    color: '#3B82F6',
                },
            };

            const rzp1 = new (window as any).Razorpay(options);
            rzp1.open();

        } catch (error) {
            console.error('Payment Error:', error);
            onError?.(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handlePayment}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
        >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Pay Now'}
        </button>
    );
}
