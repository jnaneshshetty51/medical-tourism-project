/**
 * Jest test setup file for shared utilities
 */

// Set test environment variables
process.env.NODE_ENV = 'test';

// Mock console methods in tests to reduce noise
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};

jest.setTimeout(10000);
