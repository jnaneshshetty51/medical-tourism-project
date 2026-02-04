import { Router } from 'express';
import contactRouter from './contact';
import testimonialsRouter from './testimonials';

const router = Router();

// Public routes (no authentication required)
router.use('/contact', contactRouter);
router.use('/testimonials', testimonialsRouter);

export default router;
