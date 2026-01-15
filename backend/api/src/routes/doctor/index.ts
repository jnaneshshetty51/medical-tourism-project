import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import casesRouter from './cases';
import casesDetailRouter from './cases-detail';
import profileRouter from './profile';
import dashboardRouter from './dashboard';
import videoCallRouter from './video-call';
import settingsRouter from './settings';
import notificationsRouter from './notifications';
import appointmentsRouter from './appointments';
import messagesRouter from './messages';

const router = Router();

// All doctor routes require authentication and doctor role
router.use(authenticate);
router.use(requireRole(ROLES.DOCTOR));

// Dashboard routes
router.use('/dashboard', dashboardRouter);

// Cases routes
router.use('/cases', casesRouter);
router.use('/cases', casesDetailRouter); // Detail routes (GET/POST /:id)

// Profile routes
router.use('/profile', profileRouter);

// Settings routes
router.use('/settings', settingsRouter);

// Notifications routes
router.use('/notifications', notificationsRouter);

// Appointments routes
router.use('/appointments', appointmentsRouter);

// Video call routes
router.use('/video-call', videoCallRouter);

// Messages routes
router.use('/messages', messagesRouter);

export default router;
