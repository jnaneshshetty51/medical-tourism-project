export const razorpay = {
    orders: {
        create: async (options: { amount: number; currency: string; receipt: string }) => {
            // Simulate Razorpay order creation
            console.log('Mock Razorpay Order Created:', options);
            return {
                id: `order_${Math.random().toString(36).substring(7)}`,
                amount: options.amount,
                currency: options.currency,
                receipt: options.receipt,
                status: 'created',
            };
        },
    },
    utils: {
        verifyPaymentSignature: (params: { order_id: string; payment_id: string; signature: string }) => {
            // Always return true for mock
            return true;
        }
    }
};
