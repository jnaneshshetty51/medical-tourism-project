# Testing Infrastructure Setup

This document describes the testing infrastructure that has been set up for the Medical Tourism Project.

## Overview

The project now has comprehensive testing infrastructure using **Jest** for both unit and integration tests.

## Test Configuration

### Backend API Tests
- **Location**: `backend/api/`
- **Config**: `backend/api/jest.config.ts`
- **Test Files**: `backend/api/src/__tests__/`

### Shared Utilities Tests
- **Location**: `libs/shared/utilities/`
- **Config**: `libs/shared/utilities/jest.config.ts`
- **Test Files**: `libs/shared/utilities/src/__tests__/`

## Running Tests

### Backend API
```bash
cd backend/api

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- auth.test.ts
```

### Shared Utilities
```bash
# From root directory using Nx
nx test shared-utilities

# Or from the utilities directory (if package.json exists)
cd libs/shared/utilities
npm test
```

### All Tests (Nx Workspace)
```bash
# From root directory
npm run test:all

# Run tests for affected projects
npm run affected:test
```

## Test Structure

### Unit Tests
Unit tests test individual functions and utilities in isolation:
- **Location**: `__tests__/middleware/`, `__tests__/utils/`
- **Examples**: 
  - `backend/api/src/__tests__/middleware/auth.test.ts`
  - `libs/shared/utilities/src/__tests__/case-utils.test.ts`
  - `libs/shared/utilities/src/__tests__/env.test.ts`

### Integration Tests
Integration tests test API routes end-to-end:
- **Location**: `__tests__/routes/`
- **Examples**:
  - `backend/api/src/__tests__/routes/health.test.ts`
  - `backend/api/src/__tests__/routes/auth.test.ts`
  - `backend/api/src/__tests__/routes/patient-dashboard.test.ts`

## Test Helpers

Test helper utilities are available in `backend/api/src/__tests__/helpers.ts`:
- `createMockRequest()` - Create mock Express request with authentication
- `createMockResponse()` - Create mock Express response
- `createMockNext()` - Create mock Express next function
- `wait()` - Utility for async delays in tests

## Test Setup

Test setup files configure the test environment:
- `backend/api/src/__tests__/setup.ts` - Sets test environment variables
- `libs/shared/utilities/src/__tests__/setup.ts` - Sets test environment for utilities

## Coverage

Coverage reports are generated when running tests with coverage:
- **Location**: `coverage/` directory
- **Formats**: Text, LCOV, HTML
- **View HTML**: Open `coverage/index.html` in a browser

## Writing New Tests

### Unit Test Example
```typescript
import { someFunction } from '../../utils/some-utils';

describe('someFunction', () => {
  it('should return expected result', () => {
    const result = someFunction('input');
    expect(result).toBe('expected');
  });
});
```

### Integration Test Example
```typescript
import request from 'supertest';
import app from '../../app';

describe('GET /api/endpoint', () => {
  it('should return 200 with data', async () => {
    const response = await request(app)
      .get('/api/endpoint')
      .expect(200);
    
    expect(response.body).toHaveProperty('data');
  });
});
```

## Mocking

### Prisma Mocking
```typescript
jest.mock('@medical-tourism-project/shared-utilities', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));
```

### Auth Mocking
```typescript
jest.mock('@medical-tourism-project/shared-auth', () => ({
  verifyToken: jest.fn((token) => {
    if (token === 'valid-token') {
      return { id: 'user-123', email: 'test@example.com', role: 'PATIENT' };
    }
    throw new Error('Invalid token');
  }),
}));
```

## Environment Variables

Tests use test-specific environment variables:
- `NODE_ENV=test`
- `JWT_SECRET=test-jwt-secret-key-for-testing-only`
- `NEXTAUTH_SECRET=test-nextauth-secret-for-testing-only`
- `DATABASE_URL` - Can be set to use test database

## CI/CD Integration

Tests are configured to run in CI/CD pipelines:
- GitHub Actions workflow: `.github/workflows/test-api.yml`
- Tests run automatically on push to main/develop branches

## Next Steps

1. **Add more unit tests** for utilities and middleware
2. **Add more integration tests** for all API routes
3. **Add E2E tests** for critical user flows
4. **Set up test database** for integration tests
5. **Add test coverage thresholds** in Jest config
6. **Add snapshot testing** for complex data structures

## Dependencies

### Backend API
- `jest` - Testing framework
- `@types/jest` - TypeScript types for Jest
- `ts-jest` - TypeScript preprocessor for Jest
- `supertest` - HTTP assertion library
- `@types/supertest` - TypeScript types for supertest

### Shared Utilities
- `jest` - Testing framework
- `@types/jest` - TypeScript types for Jest
- `ts-jest` - TypeScript preprocessor for Jest

## Troubleshooting

### Tests not found
- Ensure test files match the pattern: `*.test.ts` or `*.spec.ts`
- Check that files are in `__tests__/` directories or match the `testMatch` pattern

### Module resolution errors
- Check `moduleNameMapper` in `jest.config.ts`
- Ensure path aliases match your `tsconfig.json`

### Database connection errors
- Set `DATABASE_URL` environment variable for tests
- Use a separate test database
- Mock Prisma calls instead of using real database

### Authentication errors in tests
- Use `createMockRequest()` helper with user data
- Mock JWT token verification
- Set test JWT_SECRET in setup file
