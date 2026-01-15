import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_123456789');

export const sendEmail = async (to: string, subject: string, html: string) => {
    if (!process.env.RESEND_API_KEY) {
        console.log('Mock Email Sent (Resend):', { to, subject });
        return;
    }

    try {
        await resend.emails.send({
            from: 'AstraVeda Global Care <onboarding@resend.dev>', // Use verified domain in prod
            to: [to],
            subject: subject,
            html: html,
        });
    } catch (error) {
        console.error('Error sending email:', error);
    }
};
