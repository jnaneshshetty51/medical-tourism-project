# Backend API Tests

This directory contains unit and integration tests for the backend API.

## Test Structure

- `__tests__/` - Test files
  - `setup.ts` - Jest setup configuration
  - `helpers.ts` - Test helper utilities
  - `middleware/` - Middleware unit tests
  - `routes/` - API route integration tests

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- auth.test.ts
```

## Test Types

### Unit Tests
- Test individual functions and utilities in isolation
- Located in `__tests__/middleware/`
- Mock external dependencies

### Integration Tests
- Test API routes end-to-end
- Located in `__tests__/routes/`
- Use supertest to make HTTP requests
- Mock database calls with Prisma

## Writing Tests

### Example Unit Test

```typescript
import { someFunction } from '../../utils/some-utils';

describe('someFunction', () => {
  it('should do something', () => {
    const result = someFunction('input');
    expect(result).toBe('expected');
  });
});
```

### Example Integration Test

```typescript
import request from 'supertest';
import app from '../../app';

describe('GET /api/endpoint', () => {
  it('should return 200', async () => {
    const response = await request(app)
      .get('/api/endpoint')
      .expect(200);
    
    expect(response.body).toHaveProperty('data');
  });
});
```

## Test Helpers

Use helper functions from `helpers.ts`:
- `createMockRequest()` - Create mock Express request
- `createMockResponse()` - Create mock Express response
- `createMockNext()` - Create mock next function

## Environment Variables

Tests use test-specific environment variables set in `setup.ts`:
- `NODE_ENV=test`
- `JWT_SECRET=test-jwt-secret-key-for-testing-only`
- `DATABASE_URL` - Can be set to use test database

## Coverage

Coverage reports are generated in the `coverage/` directory when running `npm run test:coverage`.
