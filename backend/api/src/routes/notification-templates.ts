import { Router, Response } from 'express';
import { authenticate, requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { NotificationTemplateService } from '../services/notification-template.service';

const router = Router();
const templateService = new NotificationTemplateService();

/**
 * GET /api/notification-templates
 * Get all notification templates
 */
router.get(
    '/',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const trigger = req.query.trigger as string | undefined;
            const isActive = req.query.isActive
                ? req.query.isActive === 'true'
                : undefined;

            const templates = await templateService.getTemplates({
                trigger: trigger as any,
                isActive,
            });

            return res.json({
                success: true,
                templates,
                count: templates.length,
            });
        } catch (error: any) {
            console.error('Error fetching templates:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * GET /api/notification-templates/:id
 * Get template by ID
 */
router.get(
    '/:id',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const template = await templateService.getTemplateById(id);

            if (!template) {
                return res.status(404).json({ error: 'Template not found' });
            }

            return res.json({
                success: true,
                template,
            });
        } catch (error: any) {
            console.error('Error fetching template:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-templates
 * Create a new notification template
 */
router.post(
    '/',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const {
                name,
                trigger,
                recipientType,
                channels,
                subject,
                message,
                whatsappMessage,
                priority,
                category,
                link,
                isActive,
            } = req.body;

            if (!name || !trigger || !recipientType || !channels || !subject || !message) {
                return res.status(400).json({
                    error:
                        'Name, trigger, recipientType, channels, subject, and message are required',
                });
            }

            const template = await templateService.createTemplate({
                name,
                trigger,
                recipientType,
                channels,
                subject,
                message,
                whatsappMessage,
                priority,
                category,
                link,
                isActive,
            });

            return res.json({
                success: true,
                template,
            });
        } catch (error: any) {
            console.error('Error creating template:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * PUT /api/notification-templates/:id
 * Update a notification template
 */
router.put(
    '/:id',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const template = await templateService.updateTemplate({
                id,
                ...updateData,
            });

            return res.json({
                success: true,
                template,
            });
        } catch (error: any) {
            console.error('Error updating template:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * DELETE /api/notification-templates/:id
 * Delete a notification template
 */
router.delete(
    '/:id',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            await templateService.deleteTemplate(id);

            return res.json({
                success: true,
                message: 'Template deleted successfully',
            });
        } catch (error: any) {
            console.error('Error deleting template:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * PATCH /api/notification-templates/:id/toggle
 * Toggle template active status
 */
router.patch(
    '/:id/toggle',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const template = await templateService.toggleTemplateStatus(id);

            return res.json({
                success: true,
                template,
            });
        } catch (error: any) {
            console.error('Error toggling template status:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

/**
 * POST /api/notification-templates/initialize-defaults
 * Initialize default notification templates
 */
router.post(
    '/initialize-defaults',
    authenticate,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            await templateService.initializeDefaultTemplates();

            return res.json({
                success: true,
                message: 'Default templates initialized successfully',
            });
        } catch (error: any) {
            console.error('Error initializing default templates:', error);
            return res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
);

export default router;
