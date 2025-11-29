# Razorpay Payment Gateway Integration Setup

This document provides instructions for setting up and configuring the Razorpay payment gateway integration in the AstraVeda Medical Tourism Platform.

## Overview

The payment system is now fully integrated with Razorpay, supporting:
- ✅ Payment initiation and checkout
- ✅ Payment verification (client-side and server-side)
- ✅ Webhook handling for payment status updates
- ✅ Automatic invoice generation
- ✅ Refund processing
- ✅ Email notifications for payment events

## Environment Variables

Add these to your `.env` file:

```env
# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# Base URL (for email links)
NEXTAUTH_URL=http://localhost:3000  # Use your production URL in production
```

### Getting Razorpay Credentials

1. **Sign up for Razorpay:**
   - Visit [https://razorpay.com](https://razorpay.com)
   - Create an account or log in

2. **Get API Keys:**
   - Go to Dashboard → Settings → API Keys
   - For testing: Use "Test" mode keys
   - For production: Use "Live" mode keys
   - Copy the `Key ID` and `Key Secret`

3. **Set up Webhook Secret:**
   - Go to Dashboard → Settings → Webhooks
   - Create a webhook endpoint (see Webhook Setup below)
   - Copy the webhook secret

## Webhook Setup

### 1. Create Webhook Endpoint in Razorpay Dashboard

1. Go to Razorpay Dashboard → Settings → Webhooks
2. Click "Add New Webhook"
3. Set the webhook URL: `https://yourdomain.com/api/webhooks/razorpay`
4. Select the following events:
   - `payment.captured` ✅
   - `payment.failed` ✅
   - `order.paid` ✅
   - `refund.created` ✅
   - `refund.processed` ✅
5. Save the webhook secret and add it to `.env` as `RAZORPAY_WEBHOOK_SECRET`

### 2. Local Development (Using ngrok or similar)

For local development, use a tunneling service:

```bash
# Install ngrok
npm install -g ngrok

# Start your Next.js app
npm run dev

# In another terminal, expose localhost:3000
ngrok http 3000

# Use the ngrok URL in Razorpay webhook settings:
# https://your-ngrok-url.ngrok.io/api/webhooks/razorpay
```

## Payment Flow

### 1. Payment Initiation

When a patient clicks "Pay Now":
1. Frontend calls `/api/patient/payments/initiate`
2. Server creates a Razorpay order
3. Returns order details to frontend
4. Frontend opens Razorpay checkout modal

### 2. Payment Verification

After payment in Razorpay checkout:
1. Razorpay calls success handler
2. Frontend calls `/api/patient/payments/verify`
3. Server verifies payment signature
4. Updates payment status to SUCCESS
5. Generates invoice
6. Sends confirmation email

### 3. Webhook Processing (Backup)

Razorpay also sends webhooks:
1. Razorpay sends webhook to `/api/webhooks/razorpay`
2. Server verifies webhook signature
3. Updates payment status (if not already updated)
4. Sends emails if needed
5. Triggers external webhooks

## Supported Payment Methods

- Credit/Debit Cards
- Net Banking
- UPI
- Wallets (Paytm, PhonePe, etc.)

Note: Available methods depend on your Razorpay account configuration.

## Currency Support

- **Primary:** INR (Indian Rupees)
- **International:** USD (US Dollars)

Note: International currencies may have additional fees. Configure in Razorpay dashboard.

## Testing

### Test Mode

1. Use Razorpay test API keys
2. Use test cards from [Razorpay Test Cards](https://razorpay.com/docs/payments/test-cards/)

### Test Card Numbers

```
Card Number: 4111 1111 1111 1111
CVV: Any 3 digits
Expiry: Any future date
Name: Any name
```

### Test Scenarios

1. **Successful Payment:**
   - Use any test card
   - Complete payment
   - Verify payment status updates
   - Check email received

2. **Failed Payment:**
   - Use card number: 5104 0600 0000 0008
   - Payment will fail
   - Verify status updates to FAILED
   - Check failure email

3. **Webhook Testing:**
   - Use Razorpay webhook testing tool
   - Send test events
   - Verify webhook handler processes them

## Refund Processing

### Automatic Refunds

1. Patient requests refund via UI
2. System creates Razorpay refund
3. Refund processed automatically (if funds available)
4. Status updated via webhook

### Manual Refunds

If automatic refund fails:
1. Refund request saved in database
2. Status: PENDING
3. Admin can process manually via Razorpay dashboard
4. Update status in admin panel

## Error Handling

### Common Issues

1. **"Payment gateway not configured"**
   - Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env
   - Restart server after adding env variables

2. **"Invalid payment signature"**
   - Check RAZORPAY_KEY_SECRET matches Razorpay dashboard
   - Ensure no extra spaces in .env file

3. **"Webhook signature mismatch"**
   - Check RAZORPAY_WEBHOOK_SECRET
   - Verify webhook URL in Razorpay dashboard

4. **Payment status not updating**
   - Check webhook is configured correctly
   - Check server logs for webhook errors
   - Verify payment manually via Razorpay dashboard

### Debugging

Enable debug logging:

```env
NODE_ENV=development
```

Check server logs for detailed error messages.

## Security Considerations

1. **Never expose secrets:**
   - Keep `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` secure
   - Never commit to version control
   - Use environment variables only

2. **Signature Verification:**
   - All webhooks are verified using HMAC SHA256
   - Payment verification uses Razorpay signature

3. **HTTPS Required:**
   - Webhooks only work over HTTPS
   - Use HTTPS in production
   - Use ngrok for local development

## Production Checklist

Before going live:

- [ ] Switch to Live mode API keys
- [ ] Update `NEXTAUTH_URL` to production domain
- [ ] Configure webhook URL to production domain
- [ ] Test payment flow end-to-end
- [ ] Test refund flow
- [ ] Verify email notifications work
- [ ] Set up monitoring/alerts for failed payments
- [ ] Review Razorpay dashboard settings
- [ ] Enable necessary payment methods
- [ ] Configure settlement account

## API Endpoints

### Payment Endpoints

- `POST /api/patient/payments/initiate` - Create Razorpay order
- `POST /api/patient/payments/verify` - Verify payment signature
- `GET /api/patient/payments` - List patient payments
- `GET /api/patient/payments/[id]/invoice` - Download invoice PDF

### Refund Endpoints

- `POST /api/patient/payments/[id]/refund` - Create refund request

### Webhook Endpoint

- `POST /api/webhooks/razorpay` - Razorpay webhook handler

## Support

For issues:
1. Check Razorpay [Documentation](https://razorpay.com/docs/)
2. Check server logs
3. Contact Razorpay support
4. Review this document

---

**Last Updated:** January 2025  
**Status:** ✅ Production Ready

