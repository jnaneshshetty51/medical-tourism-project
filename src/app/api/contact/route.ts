import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(request: Request) {
    const form = await request.formData();
    const field = (name: string) => {
        const value = form.get(name);
        return typeof value === 'string' ? value.trim() : '';
    };
    const name = field('name');
    const email = field('email');
    const subject = field('subject');
    const message = field('message');
    if (!name || !subject || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: 'Enter your name, email, subject and message.' }, { status: 400 });
    }
    if (!process.env.RESEND_API_KEY) {
        return NextResponse.json({ error: 'Please email care@astraveda.io directly.' }, { status: 503 });
    }
    try {
        const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
            from: process.env.CONTACT_FROM_EMAIL || 'AstraVeda Global Care <onboarding@resend.dev>',
            to: 'care@astraveda.io',
            replyTo: email,
            subject,
            text: [name, email, field('phone'), message].filter(Boolean).join('\n\n'),
        });
        if (error) throw new Error('Delivery failed');
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Delivery failed. Try again or email care@astraveda.io.' }, { status: 502 });
    }
}
