import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { razorpay } from '@/lib/razorpay';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { type } = await req.json();

        if (type === 'razorpay') {
            // Test Razorpay connection by fetching a dummy order or checking keys
            if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
                return NextResponse.json({ success: false, message: 'Razorpay keys are missing in environment variables.' });
            }

            try {
                // Attempt to fetch payments (limit 1) just to check auth
                await razorpay.payments.all({ count: 1 });
                return NextResponse.json({ success: true, message: 'Razorpay connection successful!' });
            } catch (error: any) {
                return NextResponse.json({ success: false, message: `Razorpay connection failed: ${error.message}` });
            }
        }

        if (type === 'email') {
            if (!process.env.RESEND_API_KEY) {
                return NextResponse.json({ success: false, message: 'Resend API key is missing in environment variables.' });
            }

            try {
                await sendEmail(
                    session.user.email || 'test@example.com',
                    'Integration Test',
                    '<p>This is a test email from your AstraVeda Global Care Admin Panel.</p>'
                );
                return NextResponse.json({ success: true, message: `Test email sent to ${session.user.email}!` });
            } catch (error: any) {
                return NextResponse.json({ success: false, message: `Email sending failed: ${error.message}` });
            }
        }

        return NextResponse.json({ error: 'Invalid test type' }, { status: 400 });

    } catch (error) {
        console.error('Integration test error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
