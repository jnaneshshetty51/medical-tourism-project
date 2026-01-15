import request from 'supertest';
import app from '../../app';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { generateToken } from '@medical-tourism-project/shared-auth';

// Mock Prisma
jest.mock('@medical-tourism-project/shared-utilities', () => ({
  prisma: {
    case: {
      findMany: jest.fn(),
    },
  },
}));

describe('Patient Dashboard Routes', () => {
  let authToken: string;

  beforeEach(() => {
    // Generate a test token
    authToken = generateToken({
      id: 'patient-123',
      email: 'patient@example.com',
      role: 'PATIENT',
      name: 'Test Patient',
    });
  });

  describe('GET /api/patient/dashboard', () => {
    it('should return 401 if not authenticated', async () => {
      const response = await request(app)
        .get('/api/patient/dashboard')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return dashboard data for authenticated patient', async () => {
      (prisma.case.findMany as jest.Mock).mockResolvedValue([
        {
          id: 'case-1',
          status: 'ACTIVE',
          treatmentType: 'Surgery',
          createdAt: new Date(),
          patient: {
            id: 'patient-123',
            name: 'Test Patient',
            email: 'patient@example.com',
          },
          quotes: [
            {
              id: 'quote-1',
              status: 'APPROVED',
              costMin: 1000,
              costMax: 2000,
              hospital: { name: 'Test Hospital' },
            },
          ],
          payments: [
            {
              id: 'payment-1',
              status: 'PENDING',
              amount: 1500,
              currency: 'USD',
            },
          ],
          hospitalAssignments: [],
        },
      ]);

      const response = await request(app)
        .get('/api/patient/dashboard')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('stats');
      expect(response.body).toHaveProperty('recentCases');
      expect(response.body).toHaveProperty('upcomingAppointments');
      expect(response.body.stats).toHaveProperty('totalCases');
      expect(response.body.stats).toHaveProperty('activeCases');
    });

    it('should return 403 if user is not a patient', async () => {
      const adminToken = generateToken({
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'ADMIN',
      });

      const response = await request(app)
        .get('/api/patient/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/patient/dashboard/next-actions', () => {
    it('should return next actions for authenticated patient', async () => {
      (prisma.case.findMany as jest.Mock).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/patient/dashboard/next-actions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('actions');
      expect(Array.isArray(response.body.actions)).toBe(true);
    });
  });
});
