import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import doctorsRouter from './doctors';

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
router.use('/doctors', doctorsRouter);

import casesRouter from './cases';
router.use('/cases', casesRouter);

import financeRouter from './finance';
router.use('/finance', financeRouter);

import auditRouter from './audit';
router.use('/audit', auditRouter);

export default router;
