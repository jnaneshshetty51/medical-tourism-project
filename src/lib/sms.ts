import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

export const sendSMS = async (to: string, body: string) => {
    if (!client) {
        console.log('Mock SMS Sent (Twilio):', { to, body });
        return;
    }

    try {
        await client.messages.create({
            body: body,
            from: fromNumber,
            to: to,
        });
    } catch (error) {
        console.error('Error sending SMS:', error);
    }
};
