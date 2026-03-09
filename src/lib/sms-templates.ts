import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

function getClient() {
    if (!accountSid || !authToken) return null;
    return twilio(accountSid, authToken);
}

async function sendSMS(to: string, body: string): Promise<boolean> {
    const client = getClient();
    if (!client || !fromNumber) {
        console.log('[SMS Mock]', { to, body });
        return true;
    }
    try {
        await client.messages.create({ body, from: fromNumber, to });
        return true;
    } catch (error) {
        console.error('[SMS Error]', error);
        return false;
    }
}

export async function sendAppointmentReminderSMS(params: {
    to: string;
    patientName: string;
    doctorName: string;
    date: string;
    time: string;
    type: string;
}): Promise<boolean> {
    const typeLabel = params.type === 'VIDEO_CONSULTATION' ? 'video consultation' : 'appointment';
    const body = `AstraVeda: Hi ${params.patientName}, reminder for your ${typeLabel} with Dr. ${params.doctorName} on ${params.date} at ${params.time}. Reply STOP to opt out.`;
    return sendSMS(params.to, body);
}

export async function sendPaymentReminderSMS(params: {
    to: string;
    patientName: string;
    amount: number;
    currency: string;
    dueDate: string;
    paymentUrl: string;
}): Promise<boolean> {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: params.currency,
    }).format(params.amount);
    const body = `AstraVeda: Hi ${params.patientName}, a payment of ${formatted} is due on ${params.dueDate}. Pay here: ${params.paymentUrl} Reply STOP to opt out.`;
    return sendSMS(params.to, body);
}

export async function sendCaseUpdateSMS(params: {
    to: string;
    patientName: string;
    caseId: string;
    newStatus: string;
    dashboardUrl: string;
}): Promise<boolean> {
    const body = `AstraVeda: Hi ${params.patientName}, your case #${params.caseId.slice(-8).toUpperCase()} status changed to "${params.newStatus}". View details: ${params.dashboardUrl}`;
    return sendSMS(params.to, body);
}

export async function sendOTPSMS(params: {
    to: string;
    code: string;
    expiresInMinutes?: number;
}): Promise<boolean> {
    const expiry = params.expiresInMinutes ?? 10;
    const body = `AstraVeda: Your verification code is ${params.code}. Valid for ${expiry} minutes. Do not share this code with anyone.`;
    return sendSMS(params.to, body);
}

export async function sendQuoteReceivedSMS(params: {
    to: string;
    patientName: string;
    hospitalName: string;
    amount: number;
    currency: string;
    quoteUrl: string;
}): Promise<boolean> {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: params.currency,
    }).format(params.amount);
    const body = `AstraVeda: Hi ${params.patientName}, you have a new quote from ${params.hospitalName} for ${formatted}. Review it: ${params.quoteUrl}`;
    return sendSMS(params.to, body);
}
