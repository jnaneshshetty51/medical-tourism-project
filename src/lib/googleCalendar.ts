import { google } from 'googleapis';
import { prisma } from '@medical-tourism-project/shared-utilities';

const getOAuthClient = async () => {
    const settings = await prisma.integrationSettings.findUnique({
        where: { provider: 'GOOGLE' }
    });

    if (!settings || !settings.isEnabled) return null;

    try {
        const creds = JSON.parse(settings.credentials);
        const oauth2Client = new google.auth.OAuth2(
            creds.clientId,
            creds.clientSecret,
            process.env.NEXTAUTH_URL + '/api/integrations/google/callback'
        );

        oauth2Client.setCredentials({
            refresh_token: creds.refreshToken
        });

        return oauth2Client;
    } catch (error) {
        console.error('Error initializing Google OAuth client:', error);
        return null;
    }
};

export const createCalendarEvent = async (event: any) => {
    const auth = await getOAuthClient();
    if (!auth) {
        console.log('Google Calendar not configured, skipping event creation.');
        return;
    }

    const calendar = google.calendar({ version: 'v3', auth });

    try {
        await calendar.events.insert({
            calendarId: 'primary',
            requestBody: {
                summary: event.title,
                description: event.description,
                start: { dateTime: event.startTime },
                end: { dateTime: event.endTime },
                attendees: event.attendees?.map((email: string) => ({ email })),
            },
        });
        console.log('Google Calendar event created:', event.title);
    } catch (error) {
        console.error('Error creating Google Calendar event:', error);
    }
};
