import { prisma } from '@medical-tourism-project/shared-utilities';
import { NotificationTrigger, NotificationChannel } from './notification-automation.service';

export interface CreateTemplateInput {
    name: string;
    trigger: NotificationTrigger;
    recipientType: string;
    channels: NotificationChannel[];
    subject: string;
    message: string;
    whatsappMessage?: string;
    priority?: string;
    category?: string;
    link?: string;
    isActive?: boolean;
}

export interface UpdateTemplateInput extends Partial<CreateTemplateInput> {
    id: string;
}

export class NotificationTemplateService {
    /**
     * Create a new notification template
     */
    async createTemplate(input: CreateTemplateInput) {
        return prisma.notificationTemplate.create({
            data: {
                name: input.name,
                trigger: input.trigger,
                recipientType: input.recipientType,
                channels: JSON.stringify(input.channels),
                subject: input.subject,
                message: input.message,
                whatsappMessage: input.whatsappMessage || input.message,
                priority: input.priority || 'NORMAL',
                category: input.category || null,
                link: input.link || null,
                isActive: input.isActive !== false,
            },
        });
    }

    /**
     * Update an existing template
     */
    async updateTemplate(input: UpdateTemplateInput) {
        const updateData: any = {};

        if (input.name !== undefined) updateData.name = input.name;
        if (input.trigger !== undefined) updateData.trigger = input.trigger;
        if (input.recipientType !== undefined) updateData.recipientType = input.recipientType;
        if (input.channels !== undefined) updateData.channels = JSON.stringify(input.channels);
        if (input.subject !== undefined) updateData.subject = input.subject;
        if (input.message !== undefined) updateData.message = input.message;
        if (input.whatsappMessage !== undefined) updateData.whatsappMessage = input.whatsappMessage;
        if (input.priority !== undefined) updateData.priority = input.priority;
        if (input.category !== undefined) updateData.category = input.category;
        if (input.link !== undefined) updateData.link = input.link;
        if (input.isActive !== undefined) updateData.isActive = input.isActive;

        return prisma.notificationTemplate.update({
            where: { id: input.id },
            data: updateData,
        });
    }

    /**
     * Get all templates
     */
    async getTemplates(filters?: { trigger?: NotificationTrigger; isActive?: boolean }) {
        const where: any = {};

        if (filters?.trigger) {
            where.trigger = filters.trigger;
        }

        if (filters?.isActive !== undefined) {
            where.isActive = filters.isActive;
        }

        return prisma.notificationTemplate.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Get template by ID
     */
    async getTemplateById(id: string) {
        return prisma.notificationTemplate.findUnique({
            where: { id },
        });
    }

    /**
     * Delete a template
     */
    async deleteTemplate(id: string) {
        return prisma.notificationTemplate.delete({
            where: { id },
        });
    }

    /**
     * Toggle template active status
     */
    async toggleTemplateStatus(id: string) {
        const template = await prisma.notificationTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            throw new Error('Template not found');
        }

        return prisma.notificationTemplate.update({
            where: { id },
            data: { isActive: !template.isActive },
        });
    }

    /**
     * Get default templates for common triggers
     */
    async getDefaultTemplates(): Promise<CreateTemplateInput[]> {
        return [
            {
                name: 'Case Status Changed - Patient Notification',
                trigger: 'CASE_STATUS_CHANGE',
                recipientType: 'CASE_PATIENT',
                channels: ['IN_APP', 'EMAIL'],
                subject: 'Case Status Update: {{caseReferenceNumber}}',
                message:
                    '<p>Dear {{recipientName}},</p><p>Your case {{caseReferenceNumber}} status has been updated to <strong>{{newStatus}}</strong>.</p><p>Treatment Type: {{treatmentType}}</p>',
                whatsappMessage:
                    'Your case {{caseReferenceNumber}} status has been updated to {{newStatus}}. Treatment: {{treatmentType}}',
                priority: 'NORMAL',
                category: 'CASE',
            },
            {
                name: 'Medical Opinion Submitted - Patient Notification',
                trigger: 'OPINION_SUBMITTED',
                recipientType: 'CASE_PATIENT',
                channels: ['IN_APP', 'EMAIL'],
                subject: 'New Medical Opinion Available',
                message:
                    '<p>Dear {{recipientName}},</p><p>A new medical opinion has been submitted for your case {{caseReferenceNumber}}.</p>',
                whatsappMessage:
                    'A new medical opinion has been submitted for your case {{caseReferenceNumber}}.',
                priority: 'HIGH',
                category: 'CASE',
            },
            {
                name: 'Payment Due Reminder',
                trigger: 'PAYMENT_DUE',
                recipientType: 'CASE_PATIENT',
                channels: ['IN_APP', 'EMAIL', 'WHATSAPP'],
                subject: 'Payment Due: {{paymentAmount}} {{paymentCurrency}}',
                message:
                    '<p>Dear {{recipientName}},</p><p>Payment of {{paymentAmount}} {{paymentCurrency}} is due on {{paymentDueDate}} for case {{caseReferenceNumber}}.</p>',
                whatsappMessage:
                    'Payment reminder: {{paymentAmount}} {{paymentCurrency}} due on {{paymentDueDate}} for case {{caseReferenceNumber}}.',
                priority: 'HIGH',
                category: 'PAYMENT',
            },
            {
                name: 'SLA Breach Alert - Admin',
                trigger: 'SLA_BREACH',
                recipientType: 'ALL_ADMINS',
                channels: ['IN_APP', 'EMAIL'],
                subject: 'SLA Breach Alert: {{caseReferenceNumber}}',
                message:
                    '<p>SLA breach detected for case {{caseReferenceNumber}}.</p><p>Type: {{slaType}}</p><p>Breach Time: {{breachTime}}</p>',
                priority: 'URGENT',
                category: 'SLA_BREACH',
            },
            {
                name: 'Travel Milestone - Patient',
                trigger: 'TRAVEL_MILESTONE',
                recipientType: 'CASE_PATIENT',
                channels: ['IN_APP', 'EMAIL', 'WHATSAPP'],
                subject: 'Travel Update: {{milestone}}',
                message:
                    '<p>Dear {{recipientName}},</p><p>Travel milestone: {{milestone}}</p><p>Destination: {{travelDestination}}</p><p>Date: {{travelDate}}</p>',
                whatsappMessage:
                    'Travel update: {{milestone}}. Destination: {{travelDestination}}, Date: {{travelDate}}',
                priority: 'NORMAL',
                category: 'TRAVEL',
            },
        ];
    }

    /**
     * Initialize default templates
     */
    async initializeDefaultTemplates() {
        const defaults = await this.getDefaultTemplates();
        const existing = await this.getTemplates();

        for (const template of defaults) {
            const exists = existing.find(
                (t) => t.trigger === template.trigger && t.recipientType === template.recipientType
            );

            if (!exists) {
                await this.createTemplate(template);
            }
        }
    }
}
