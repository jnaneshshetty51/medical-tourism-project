import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler, notFoundHandler } from './middleware/error-handler';

// Load environment variables
dotenv.config();

// Import routes
import adminRoutes from './routes/admin';
import hospitalRoutes from './routes/hospital';
import patientRoutes from './routes/patient';
import doctorRoutes from './routes/doctor';
import authRoutes from './routes/auth';
import uploadRoutes from './routes/upload';
import notificationsRoutes from './routes/notifications';
import socialProofRoutes from './routes/social-proof';
import webhooksRoutes from './routes/webhooks';
import treatmentRecommendationsRoutes from './routes/treatment-recommendations';
import hospitalsRoutes from './routes/hospitals';
import documentsRoutes from './routes/documents';
import caseRoutingRoutes from './routes/case-routing';
import medicalOversightRoutes from './routes/medical-oversight';
import notificationAutomationRoutes from './routes/notification-automation';
import notificationTemplatesRoutes from './routes/notification-templates';
import publicRoutes from './routes/public';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
        'http://localhost:3000',  // Next.js default
        'http://localhost:3001',  // Alternative Next.js port
        'http://localhost:8081',  // Expo dev server
        'http://localhost:8085',  // Alternative Expo port
    ],
    credentials: true,
}));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        service: 'medical-tourism-api'
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/social-proof', socialProofRoutes);
app.use('/api/webhooks', webhooksRoutes);
app.use('/api/treatment-recommendations', treatmentRecommendationsRoutes);
app.use('/api/hospitals', hospitalsRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/case-routing', caseRoutingRoutes);
app.use('/api/medical-oversight', medicalOversightRoutes);
app.use('/api/notification-automation', notificationAutomationRoutes);
app.use('/api/notification-templates', notificationTemplatesRoutes);
app.use('/api/public', publicRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
