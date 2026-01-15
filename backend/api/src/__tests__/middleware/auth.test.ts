import { Request, Response, NextFunction } from 'express';
import { authenticate, requireRole, requireAdmin } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { createMockRequest, createMockResponse, createMockNext } from '../helpers';

// Mock the shared-auth module
jest.mock('@medical-tourism-project/shared-auth', () => ({
  verifyToken: jest.fn((token: string) => {
    if (token === 'valid-token') {
      return {
        id: 'user-123',
        email: 'test@example.com',
        role: 'PATIENT',
        name: 'Test User',
      };
    }
    throw new Error('Invalid token');
  }),
  hasApiRouteAccess: jest.fn((role: string) => role === 'ADMIN' || role === 'PATIENT'),
  isAdminRole: jest.fn((role: string) => role === 'ADMIN'),
}));

describe('Auth Middleware', () => {
  describe('authenticate', () => {
    it('should return 401 if no authorization header', async () => {
      const req = createMockRequest({ headers: {} }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized - No token provided' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if token is invalid', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer invalid-token' },
      }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should attach user to request if token is valid', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer valid-token' },
      }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      await authenticate(req, res, next);

      expect(req.user).toBeDefined();
      expect(req.user?.id).toBe('user-123');
      expect(req.user?.email).toBe('test@example.com');
      expect(next).toHaveBeenCalled();
    });
  });

  describe('requireRole', () => {
    it('should call next if user has required role', () => {
      const req = createMockRequest({
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: 'PATIENT' as any,
        },
      }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      const middleware = requireRole(ROLES.PATIENT);
      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should return 403 if user does not have required role', () => {
      const req = createMockRequest({
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: 'PATIENT' as any,
        },
      }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      const middleware = requireRole(ROLES.ADMIN);
      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden - Insufficient permissions' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if user is not authenticated', () => {
      const req = createMockRequest({ user: undefined }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      const middleware = requireRole(ROLES.PATIENT);
      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('requireAdmin', () => {
    it('should call next if user is admin', () => {
      const req = createMockRequest({
        user: {
          id: 'user-123',
          email: 'admin@example.com',
          role: 'ADMIN',
        },
      }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      requireAdmin(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should return 403 if user is not admin', () => {
      const req = createMockRequest({
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: 'PATIENT',
        },
      }) as any;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      requireAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden - Admin access required' });
      expect(next).not.toHaveBeenCalled();
    });
  });
});
