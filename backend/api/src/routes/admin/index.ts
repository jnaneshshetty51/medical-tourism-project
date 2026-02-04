import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import doctorsRouter from './doctors';
import casesRouter from './cases';
import financeRouter from './finance';
import auditRouter from './audit';
import dashboardRouter from './dashboard';
import patientsRouter from './patients';
import hospitalsRouter from './hospitals';

const router = Router();

// All admin routes require authentication and super admin or staff role
router.use(authenticate);
router.use(requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF));

// Health check for admin routes
router.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'Admin routes are active',
        timestamp: new Date().toISOString()
    });
});

// Admin routes
router.use('/dashboard', dashboardRouter);
router.use('/doctors', doctorsRouter);
router.use('/cases', casesRouter);
router.use('/patients', patientsRouter);
router.use('/hospitals', hospitalsRouter);
router.use('/finance', financeRouter);
router.use('/audit', auditRouter);

export default router;
