import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import casesRouter from './cases';
import casesDetailRouter from './cases-detail';
import casesQuotesRouter from './cases-quotes';
import casesDocumentsRouter from './cases-documents';
import casesStatusRouter from './cases-status';
import casesDeclineRouter from './cases-decline';
import casesMessagesRouter from './cases-messages';
import casesTimelineRouter from './cases-timeline';
import dashboardRouter from './dashboard';
import quotesRouter from './quotes';
import quotesDetailRouter from './quotes-detail';
import quotesCompareRouter from './quotes-compare';
import quotesRecommendationsRouter from './quotes-recommendations';
import notificationsRouter from './notifications';
import analyticsRouter from './analytics';
import analyticsReportsRouter from './analytics/reports';
import profileRouter from './profile';
import settingsRouter from './settings';
import appointmentsRouter from './appointments';
import appointmentsDetailRouter from './appointments-detail';
import availabilityRouter from './availability';
import financePaymentsRouter from './finance-payments';
import bookingsRouter from './bookings';
import qualityTestimonialsRouter from './quality-testimonials';
import qualityMetricsRouter from './quality-metrics';
import surveysRouter from './surveys';
import surveysDetailRouter from './surveys-detail';
import doctorsRouter from './doctors';
import teamRouter from './team';
import teamInviteRouter from './team-invite';
import surgeonsRouter from './surgeons';
import dashboardNextActionsRouter from './dashboard-next-actions';
import documentsRequestsRouter from './documents-requests';
import reportsRouter from './reports';
import reportsCustomRouter from './reports-custom';
import reportsCustomExportRouter from './reports-custom-export';
import analyticsStreamRouter from './analytics-stream';
import casesAssignmentsRouter from './cases-assignments';
import casesNotesRouter from './cases-notes';
import casesBulkRouter from './cases-bulk';
import doctorsAssignRouter from './doctors-assign';

const router = Router();

// All hospital routes require authentication and hospital role
router.use(authenticate);
router.use(requireRole(ROLES.HOSPITAL));

// Cases routes
router.use('/cases', casesRouter);
router.use('/cases', casesDetailRouter); // Detail routes (GET /:id)
router.use('/cases', casesQuotesRouter); // Quotes routes (GET/POST /:id/quotes)
router.use('/cases', casesDocumentsRouter); // Documents routes (GET/POST /:id/documents)
router.use('/cases', casesStatusRouter); // Status route (PATCH /:id/status)
router.use('/cases', casesDeclineRouter); // Decline route (POST /:id/decline)
router.use('/cases', casesMessagesRouter); // Messages routes (GET/POST /:id/messages)
router.use('/cases', casesTimelineRouter); // Timeline routes (GET/POST /:id/timeline)
router.use('/cases', casesAssignmentsRouter); // Assignments routes (GET/POST/DELETE /:id/assignments)
router.use('/cases', casesNotesRouter); // Notes routes (GET/POST/PATCH/DELETE /:id/notes)
router.use('/cases', casesBulkRouter); // Bulk operations (PATCH/DELETE /bulk)

// Dashboard routes
router.use('/dashboard', dashboardRouter);
router.use('/dashboard/next-actions', dashboardNextActionsRouter);

// Quotes routes
router.use('/quotes', quotesRouter);
router.use('/quotes', quotesDetailRouter); // Detail routes (GET/PUT /:id)
router.use('/quotes', quotesCompareRouter); // Compare routes (GET/POST /compare)
router.use('/quotes', quotesRecommendationsRouter); // Recommendations routes (GET/POST /recommendations)

// Notifications routes
router.use('/notifications', notificationsRouter);

// Analytics routes
router.use('/analytics', analyticsRouter);
router.use('/analytics/reports', analyticsReportsRouter);
router.use('/analytics', analyticsStreamRouter); // Stream route (GET /stream)

// Profile routes
router.use('/profile', profileRouter);

// Settings routes
router.use('/settings', settingsRouter);

// Appointments routes
router.use('/appointments', appointmentsRouter);
router.use('/appointments', appointmentsDetailRouter); // Detail routes (GET /:id, PATCH /:id/status)

// Availability routes
router.use('/availability', availabilityRouter);

// Finance routes
router.use('/finance/payments', financePaymentsRouter);

// Bookings routes
router.use('/bookings', bookingsRouter);

// Quality routes
router.use('/quality/testimonials', qualityTestimonialsRouter);
router.use('/quality/metrics', qualityMetricsRouter);

// Surveys routes
router.use('/surveys', surveysRouter);
router.use('/surveys', surveysDetailRouter); // Detail routes (GET /:id)

// Doctors routes
router.use('/doctors', doctorsRouter);
router.use('/doctors', doctorsAssignRouter); // Assign route (POST /:id/assign)

// Team routes
router.use('/team', teamRouter);
router.use('/team', teamInviteRouter); // Invite route (POST /invite)

// Surgeons routes
router.use('/surgeons', surgeonsRouter);

// Reports routes
router.use('/reports', reportsRouter); // Reports route (GET /)
router.use('/reports/custom', reportsCustomRouter); // Custom reports route (POST /)
router.use('/reports/custom', reportsCustomExportRouter); // Export route (POST /export)

export default router;
