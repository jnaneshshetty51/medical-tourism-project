import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import casesRouter from './cases';
import casesDetailRouter from './cases-detail';
import dashboardRouter from './dashboard';
import paymentsRouter from './payments';
import messagesRouter from './messages';
import messagesDetailRouter from './messages-detail';
import messagesSearchRouter from './messages-search';
import documentsUploadRouter from './documents-upload';
import documentsOcrRouter from './documents-ocr';
import notificationsRouter from './notifications';
import analyticsRouter from './analytics';
import profileRouter from './profile';
import travelRouter from './travel';
import travelRequestsRouter from './travel-requests';
import appointmentsRouter from './appointments';
import appointmentsAvailableSlotsRouter from './appointments-available-slots';
import appointmentsCancelRouter from './appointments-cancel';
import appointmentsRescheduleRouter from './appointments-reschedule';
import surveysRouter from './surveys';
import surveysDetailRouter from './surveys-detail';
import paymentsDetailRouter from './payments-detail';
import quotesAcceptRouter from './quotes-accept';
import quotesRejectRouter from './quotes-reject';
import quotesCompareRouter from './quotes-compare';
import quotesSelectRouter from './quotes-select';
import quotesNegotiateRouter from './quotes-negotiate';
import quotesRequestRevisionRouter from './quotes-request-revision';
import quotesInitiatePaymentRouter from './quotes-initiate-payment';
import feedbackRouter from './feedback';
import journeyRouter from './journey';
import dashboardNextActionsRouter from './dashboard-next-actions';
import documentsRequestsRouter from './documents-requests';
import videoCallRouter from './video-call';
import completeProfileRouter from './complete-profile';
import messagesSupportRouter from './messages-support';
import casesCommentsRouter from './cases-comments';
import casesCancelRouter from './cases-cancel';
import casesDownloadZipRouter from './cases-download-zip';
import paymentsRemindersRouter from './payments-reminders';

const router = Router();

// All patient routes require authentication and patient role
router.use(authenticate);
router.use(requireRole(ROLES.PATIENT));

// Cases routes
router.use('/cases', casesRouter);
router.use('/cases', casesDetailRouter); // Detail routes (GET /:id)
router.use('/cases', casesCommentsRouter); // Comments routes (GET/POST /:id/comments)
router.use('/cases', casesCancelRouter); // Cancel route (POST /:id/cancel)
router.use('/cases', casesDownloadZipRouter); // Download ZIP route (POST /:id/documents/download-zip)

// Messages routes
router.use('/messages', messagesRouter);
router.use('/messages', messagesDetailRouter); // Detail routes (GET/PUT /:id)
router.use('/messages', messagesSearchRouter); // Search route (GET /search)
router.use('/messages', messagesSupportRouter); // Support route (POST /support)

// Documents routes
router.use('/documents', documentsUploadRouter); // Upload route (POST /upload)
router.use('/documents/requests', documentsRequestsRouter); // Document requests routes (GET/POST)
router.use('/documents/ocr', documentsOcrRouter); // OCR routes (POST /, POST /upload)

// Notifications routes
router.use('/notifications', notificationsRouter);

// Analytics routes
router.use('/analytics', analyticsRouter);

// Profile routes
router.use('/profile', profileRouter);
router.use('/complete-profile', completeProfileRouter); // Complete profile route (POST)

// Travel routes
router.use('/travel', travelRouter);
router.use('/travel/requests', travelRequestsRouter); // Travel requests route (POST)

// Appointments routes
router.use('/appointments', appointmentsRouter);
router.use('/appointments', appointmentsAvailableSlotsRouter); // Available slots route (GET /available-slots)
router.use('/appointments', appointmentsCancelRouter); // Cancel route (POST /:id/cancel)
router.use('/appointments', appointmentsRescheduleRouter); // Reschedule route (POST /:id/reschedule)

// Surveys routes
router.use('/surveys', surveysRouter);
router.use('/surveys', surveysDetailRouter); // Detail route (GET /:id)

// Payments routes
router.use('/payments', paymentsRouter);
router.use('/payments', paymentsDetailRouter); // Payment detail route (GET /:id)
router.use('/payments', paymentsRemindersRouter); // Payment reminders route (GET /reminders)

// Quotes routes
router.use('/quotes', quotesAcceptRouter); // Accept route (POST /:id/accept)
router.use('/quotes', quotesRejectRouter); // Reject route (POST /:id/reject)
router.use('/quotes', quotesCompareRouter); // Compare routes (GET/POST /compare)
router.use('/quotes', quotesSelectRouter); // Select route (POST /:id/select)
router.use('/quotes', quotesNegotiateRouter); // Negotiate route (POST /:id/negotiate)
router.use('/quotes', quotesRequestRevisionRouter); // Request revision route (POST /:id/request-revision)
router.use('/quotes', quotesInitiatePaymentRouter); // Initiate payment route (POST /:id/initiate-payment)

// Feedback routes
router.use('/post-treatment/feedback', feedbackRouter);

// Dashboard routes
router.use('/dashboard', dashboardRouter);
router.use('/dashboard/next-actions', dashboardNextActionsRouter);

// Journey routes
router.use('/journey', journeyRouter);

// Video call routes
router.use('/video-call', videoCallRouter);

export default router;
