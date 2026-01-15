import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';

export async function notifyUser(
    userId: string,
    type: 'EMAIL' | 'SMS' | 'WHATSAPP',
    subject: string,
    message: string
) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    if (type === 'EMAIL' && user.email) {
        await sendEmail(user.email, subject, message);
    }
    // Implement SMS/WhatsApp logic here if API available
}

export async function logCaseHistory(
    caseId: string,
    action: string,
    details: string,
    performedBy: string = 'SYSTEM'
) {
    await prisma.caseHistory.create({
        data: {
            caseId,
            action,
            details,
            performedBy,
        },
    });
}

export async function updateCaseStatus(
    caseId: string,
    status: string,
    performedBy: string
) {
    const oldCase = await prisma.case.findUnique({ where: { id: caseId } });

    await prisma.case.update({
        where: { id: caseId },
        data: { status },
    });

    await logCaseHistory(
        caseId,
        'STATUS_CHANGE',
        `Status changed from ${oldCase?.status} to ${status}`,
        performedBy
    );

    // Notify patient via in-app notification and email
    if (oldCase?.patientId) {
        try {
            const { createNotification } = await import('@/lib/notificationService');
            await createNotification({
                userId: oldCase.patientId,
                type: 'CASE',
                title: '📋 Case Status Updated',
                message: `Your case status has been updated from ${oldCase.status} to ${status}.`,
                link: `/patient/cases/${caseId}`,
                priority: 'HIGH',
                category: 'CASE_UPDATE',
                metadata: {
                    caseId,
                    oldStatus: oldCase.status,
                    newStatus: status,
                },
            });
        } catch (notifError) {
            console.error('Error creating case status notification:', notifError);
        }

        // Also send email
        await notifyUser(
            oldCase.patientId,
            'EMAIL',
            'Case Status Update',
            `<p>Your case status has been updated to <strong>${status}</strong>.</p>`
        );
    }
}

// Helper function to send push notification
export async function sendPushNotification(userId: string, title: string, body: string, data?: any) {
    try {
        // This would integrate with a push notification service
        // Example with Firebase Cloud Messaging:
        // const user = await prisma.user.findUnique({ where: { id: userId } });
        // if (user?.pushToken) {
        //     await admin.messaging().send({
        //         token: user.pushToken,
        //         notification: { title, body },
        //         data,
        //     });
        // }

        // For now, we'll just log it
        console.log(`Push notification for ${userId}: ${title} - ${body}`);
        return { success: true };
    } catch (error) {
        console.error('Error sending push notification:', error);
        return { success: false, error };
    }
}
