import { Router } from 'express';
import metricsRouter from './metrics';
import pageViewRouter from './page-view';
import activityFeedRouter from './activity-feed';
import trustBadgesRouter from './trust-badges';

const router = Router();

// Social proof routes (public, no authentication required)
router.use('/metrics', metricsRouter);
router.use('/', pageViewRouter); // POST /page-view
router.use('/', activityFeedRouter); // GET/POST /activity-feed
router.use('/', trustBadgesRouter); // GET /trust-badges

export default router;
