/**
 * Test helper utilities
 */

import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Role } from '@medical-tourism-project/shared-constants';

/**
 * Create a mock authenticated request
 */
export function createMockRequest(overrides?: Partial<AuthenticatedRequest>): AuthenticatedRequest {
  return {
    headers: {},
    body: {},
    params: {},
    query: {},
    user: {
      id: 'test-user-id',
      email: 'test@example.com',
      role: 'PATIENT' as Role,
      name: 'Test User',
    },
    ...overrides,
  } as AuthenticatedRequest;
}

/**
 * Create a mock response
 */
export function createMockResponse(): Partial<Response> {
  const res: any = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
  };
  return res;
}

/**
 * Create a mock next function
 */
export function createMockNext(): jest.Mock {
  return jest.fn();
}

/**
 * Wait for a specified amount of time
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
