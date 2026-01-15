import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/social-proof/page-view
 * Record a page view for social proof
 */
router.post('/page-view', async (req: AuthenticatedRequest, res: Response) => {
    try {
        const {
            pageType,
            resourceId,
            resourceSlug,
            sessionId,
            duration,
        } = req.body;

        const ipAddress = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.ip || 'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';
        const referer = req.headers['referer'];

        // Extract UTM parameters if present
        const refererUrl = referer || req.headers['origin'] || '';
        let utmSource = null;
        let utmMedium = null;
        let utmCampaign = null;

        if (refererUrl) {
            try {
                const url = new URL(refererUrl);
                utmSource = url.searchParams.get('utm_source');
                utmMedium = url.searchParams.get('utm_medium');
                utmCampaign = url.searchParams.get('utm_campaign');
            } catch (e) {
                // Invalid URL, ignore
            }
        }

        const pageView = await prisma.pageView.create({
            data: {
                pageType,
                resourceId,
                resourceSlug,
                sessionId,
                duration,
                ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
                userAgent,
                referrer: referer,
                utmSource,
                utmMedium,
                utmCampaign,
            },
        });

        res.json({ success: true, id: pageView.id });
    } catch (error: any) {
        console.error('Error recording page view:', error);
        res.status(500).json({ error: 'Failed to record page view' });
    }
});

export default router;
