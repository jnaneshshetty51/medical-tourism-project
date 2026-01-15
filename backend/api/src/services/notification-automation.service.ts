import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@medical-tourism-project/shared-utilities';
import { sendWhatsApp } from '@medical-tourism-project/shared-utilities';

export type NotificationTrigger =
    | 'CASE_STATUS_CHANGE'
    | 'OPINION_SUBMITTED'
    | 'PAYMENT_DUE'
    | 'SLA_BREACH'
    | 'TRAVEL_MILESTONE';

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'WHATSAPP';

export interface NotificationContext {
    caseId?: string;
    userId?: string;
    hospitalId?: string;
    doctorId?: string;
    paymentId?: string;
    travelPlanId?: string;
    [key: string]: any;
}

export class NotificationAutomationService {
    /**
     * Process a notification trigger
     */
    async processTrigger(
        trigger: NotificationTrigger,
        context: NotificationContext
    ): Promise<void> {
        // Get active templates for this trigger
        const templates = await prisma.notificationTemplate.findMany({
            where: {
                trigger,
                isActive: true,
            },
        });

        if (templates.length === 0) {
            console.warn(`No active templates found for trigger: ${trigger}`);
            return;
        }

        // Process each template
        for (const template of templates) {
            try {
                await this.sendNotificationFromTemplate(template, context);
            } catch (error) {
                console.error(
                    `Error sending notification from template ${template.id}:`,
                    error
                );
                // Continue with other templates even if one fails
            }
        }
    }

    /**
     * Send notification from a template
     */
    private async sendNotificationFromTemplate(
        template: any,
        context: NotificationContext
    ): Promise<void> {
        // Determine recipients based on template configuration
        const recipients = await this.getRecipients(template, context);

        for (const recipient of recipients) {
            // Get user preferences
            const preferences = await prisma.notificationPreference.findUnique({
                where: { userId: recipient.id },
            });

            // Render template with context
            const renderedContent = await this.renderTemplate(template, context, recipient);

            // Send via enabled channels
            const channels = template.channels
                ? (JSON.parse(template.channels) as NotificationChannel[])
                : ['IN_APP'];

            for (const channelStr of channels) {
                const channel = channelStr as NotificationChannel;
                // Check if channel is enabled for this user
                if (!this.isChannelEnabled(channel, preferences)) {
                    continue;
                }

                try {
                    await this.sendViaChannel(channel, recipient, renderedContent, template);
                } catch (error) {
                    console.error(
                        `Error sending ${channel} notification to ${recipient.id}:`,
                        error
                    );
                }
            }
        }
    }

    /**
     * Get recipients for a notification
     */
    private async getRecipients(template: any, context: NotificationContext): Promise<any[]> {
        const recipientType = template.recipientType || 'CASE_PATIENT';

        switch (recipientType) {
            case 'CASE_PATIENT':
                if (context.caseId) {
                    const caseData = await prisma.case.findUnique({
                        where: { id: context.caseId },
                        include: { patient: true },
                    });
                    return caseData?.patient ? [caseData.patient] : [];
                }
                break;

            case 'CASE_ASSIGNED_STAFF':
                if (context.caseId) {
                    const caseData = await prisma.case.findUnique({
                        where: { id: context.caseId },
                        include: { assignedTo: true },
                    });
                    return caseData?.assignedTo ? [caseData.assignedTo] : [];
                }
                break;

            case 'HOSPITAL_STAFF':
                if (context.hospitalId) {
                    const hospitalUsers = await prisma.hospitalUser.findMany({
                        where: { hospitalId: context.hospitalId },
                        include: { user: true },
                    });
                    return hospitalUsers.map((hu) => hu.user);
                }
                break;

            case 'DOCTOR':
                if (context.doctorId) {
                    const doctor = await prisma.doctor.findUnique({
                        where: { id: context.doctorId },
                    });
                    if (doctor?.userId) {
                        const user = await prisma.user.findUnique({
                            where: { id: doctor.userId },
                        });
                        return user ? [user] : [];
                    }
                }
                break;

            case 'SPECIFIC_USER':
                if (context.userId) {
                    const user = await prisma.user.findUnique({
                        where: { id: context.userId },
                    });
                    return user ? [user] : [];
                }
                break;

            case 'ALL_ADMINS':
                return prisma.user.findMany({
                    where: {
                        role: {
                            in: ['SUPER_ADMIN', 'STAFF'],
                        },
                    },
                });

            default:
                return [];
        }

        return [];
    }

    /**
     * Render template with context variables
     */
    private async renderTemplate(
        template: any,
        context: NotificationContext,
        recipient: any
    ): Promise<{ subject: string; message: string; whatsappMessage?: string }> {
        let subject = template.subject || '';
        let message = template.message || '';
        let whatsappMessage = template.whatsappMessage || template.message || '';

        // Get context data
        const variables = await this.getTemplateVariables(context, recipient);

        // Replace variables in templates
        for (const [key, value] of Object.entries(variables)) {
            const regex = new RegExp(`{{${key}}}`, 'g');
            subject = subject.replace(regex, String(value || ''));
            message = message.replace(regex, String(value || ''));
            whatsappMessage = whatsappMessage.replace(regex, String(value || ''));
        }

        return { subject, message, whatsappMessage };
    }

    /**
     * Get template variables from context
     */
    private async getTemplateVariables(
        context: NotificationContext,
        recipient: any
    ): Promise<Record<string, any>> {
        const variables: Record<string, any> = {
            recipientName: recipient.name || 'User',
            recipientEmail: recipient.email || '',
            recipientPhone: recipient.phone || '',
        };

        // Add case data if available
        if (context.caseId) {
            const caseData = await prisma.case.findUnique({
                where: { id: context.caseId },
                include: {
                    patient: true,
                },
            });

            if (caseData) {
                variables.caseReferenceNumber = caseData.referenceNumber || caseData.id;
                variables.caseStatus = caseData.status;
                variables.treatmentType = caseData.treatmentType || 'N/A';
                variables.patientName = caseData.patient?.name || 'Patient';
            }
        }

        // Add payment data if available
        if (context.paymentId) {
            const payment = await prisma.payment.findUnique({
                where: { id: context.paymentId },
            });

            if (payment) {
                variables.paymentAmount = payment.amount;
                variables.paymentCurrency = payment.currency || 'USD';
                variables.paymentDueDate = payment.dueDate
                    ? new Date(payment.dueDate).toLocaleDateString()
                    : 'N/A';
            }
        }

        // Add travel milestone data if available
        if (context.travelPlanId) {
            const travelPlan = await prisma.travelPlan.findUnique({
                where: { id: context.travelPlanId },
                include: {
                    case: {
                        select: {
                            destinationCountry: true,
                            destinationCity: true,
                        },
                    },
                },
            });

            if (travelPlan) {
                // Get destination from case
                variables.travelDestination = travelPlan.case.destinationCountry || travelPlan.case.destinationCity || 'N/A';
                // TravelPlan doesn't have departureDate, use itinerary or flightDetails if available
                variables.travelDate = travelPlan.itinerary || travelPlan.flightDetails || 'N/A';
            }
        }

        // Add any additional context variables
        Object.assign(variables, context);

        return variables;
    }

    /**
     * Check if channel is enabled for user
     */
    private isChannelEnabled(channel: NotificationChannel, preferences: any): boolean {
        if (!preferences) {
            return true; // Default to enabled if no preferences
        }

        switch (channel) {
            case 'EMAIL':
                return preferences.emailEnabled !== false;
            case 'WHATSAPP':
                return preferences.smsEnabled !== false; // Using SMS preference for WhatsApp
            case 'IN_APP':
                return preferences.inAppEnabled !== false;
            default:
                return true;
        }
    }

    /**
     * Send notification via specific channel
     */
    private async sendViaChannel(
        channel: NotificationChannel,
        recipient: any,
        content: { subject: string; message: string; whatsappMessage?: string },
        template: any
    ): Promise<void> {
        switch (channel) {
            case 'IN_APP':
                await this.sendInAppNotification(recipient.id, content, template);
                break;

            case 'EMAIL':
                if (recipient.email) {
                    await sendEmail({
                        to: recipient.email,
                        subject: content.subject,
                        html: content.message,
                    });
                    await this.markNotificationSent(recipient.id, template, 'EMAIL');
                }
                break;

            case 'WHATSAPP':
                if (recipient.phone) {
                    await sendWhatsApp({
                        to: recipient.phone,
                        body: content.whatsappMessage || content.message,
                    });
                    await this.markNotificationSent(recipient.id, template, 'WHATSAPP');
                }
                break;
        }
    }

    /**
     * Send in-app notification
     */
    private async sendInAppNotification(
        userId: string,
        content: { subject: string; message: string },
        template: any
    ): Promise<void> {
        await prisma.notification.create({
            data: {
                userId,
                type: template.category || 'SYSTEM',
                title: content.subject,
                message: content.message,
                priority: template.priority || 'NORMAL',
                category: template.category || null,
                link: template.link || null,
                sentViaEmail: false,
                sentViaPush: false,
                sentViaSMS: false,
            },
        });
    }

    /**
     * Mark notification as sent via channel
     */
    private async markNotificationSent(
        userId: string,
        template: any,
        channel: 'EMAIL' | 'WHATSAPP'
    ): Promise<void> {
        // Find the most recent notification for this user that matches the template
        const notification = await prisma.notification.findFirst({
            where: {
                userId,
                category: template.category || null,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        if (notification) {
            const updateData: any = {};
            if (channel === 'EMAIL') {
                updateData.sentViaEmail = true;
            } else if (channel === 'WHATSAPP') {
                updateData.sentViaSMS = true; // Using SMS field for WhatsApp
            }

            await prisma.notification.update({
                where: { id: notification.id },
                data: updateData,
            });
        }
    }

    /**
     * Trigger: Case status change
     */
    async onCaseStatusChange(caseId: string, newStatus: string, oldStatus: string): Promise<void> {
        await this.processTrigger('CASE_STATUS_CHANGE', {
            caseId,
            newStatus,
            oldStatus,
        });
    }

    /**
     * Trigger: Opinion submitted
     */
    async onOpinionSubmitted(opinionId: string, caseId: string): Promise<void> {
        await this.processTrigger('OPINION_SUBMITTED', {
            opinionId,
            caseId,
        });
    }

    /**
     * Trigger: Payment due
     */
    async onPaymentDue(paymentId: string, caseId: string): Promise<void> {
        await this.processTrigger('PAYMENT_DUE', {
            paymentId,
            caseId,
        });
    }

    /**
     * Trigger: SLA breach
     */
    async onSLABreach(caseId: string, slaType: string, breachTime: Date): Promise<void> {
        await this.processTrigger('SLA_BREACH', {
            caseId,
            slaType,
            breachTime: breachTime.toISOString(),
        });
    }

    /**
     * Trigger: Travel milestone
     */
    async onTravelMilestone(
        travelPlanId: string,
        milestone: string,
        caseId: string
    ): Promise<void> {
        await this.processTrigger('TRAVEL_MILESTONE', {
            travelPlanId,
            milestone,
            caseId,
        });
    }
}
