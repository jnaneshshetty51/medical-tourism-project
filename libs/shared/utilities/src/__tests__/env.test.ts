import { validateEnv, getEnv, isProduction, isDevelopment } from '../env';

describe('env', () => {
  const originalEnv = process.env;
  const originalNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    process.env.NODE_ENV = originalNodeEnv;
  });

  describe('validateEnv', () => {
    it('should not throw in development when variables are missing', () => {
      process.env.NODE_ENV = 'development';
      delete process.env.NEXTAUTH_SECRET;
      delete process.env.NEXTAUTH_URL;
      delete process.env.DATABASE_URL;

      expect(() => validateEnv()).not.toThrow();
    });

    it('should throw in production when required variables are missing', () => {
      process.env.NODE_ENV = 'production';
      delete process.env.NEXTAUTH_SECRET;
      delete process.env.NEXTAUTH_URL;
      delete process.env.DATABASE_URL;

      expect(() => validateEnv()).toThrow('Missing required environment variables');
    });

    it('should throw if NEXTAUTH_SECRET is too short in production', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXTAUTH_SECRET = 'short';
      process.env.NEXTAUTH_URL = 'https://example.com';
      process.env.DATABASE_URL = 'postgresql://localhost/test';

      expect(() => validateEnv()).toThrow('NEXTAUTH_SECRET must be at least 32 characters');
    });

    it('should throw if NEXTAUTH_SECRET is default development secret in production', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXTAUTH_SECRET = 'development-secret-change-in-production';
      process.env.NEXTAUTH_URL = 'https://example.com';
      process.env.DATABASE_URL = 'postgresql://localhost/test';

      expect(() => validateEnv()).toThrow('NEXTAUTH_SECRET cannot be the default development secret');
    });

    it('should validate NEXTAUTH_URL format', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXTAUTH_SECRET = 'a'.repeat(32);
      process.env.NEXTAUTH_URL = 'not-a-valid-url';
      process.env.DATABASE_URL = 'postgresql://localhost/test';

      expect(() => validateEnv()).toThrow('Invalid NEXTAUTH_URL format');
    });

    it('should pass validation with all required variables in production', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXTAUTH_SECRET = 'a'.repeat(32);
      process.env.NEXTAUTH_URL = 'https://example.com';
      process.env.DATABASE_URL = 'postgresql://localhost/test';

      expect(() => validateEnv()).not.toThrow();
    });
  });

  describe('getEnv', () => {
    it('should return environment variable value', () => {
      process.env.TEST_VAR = 'test-value';
      expect(getEnv('TEST_VAR')).toBe('test-value');
    });

    it('should return undefined for non-existent variable', () => {
      delete process.env.NON_EXISTENT;
      expect(getEnv('NON_EXISTENT')).toBeUndefined();
    });
  });

  describe('isProduction', () => {
    it('should return true when NODE_ENV is production', () => {
      process.env.NODE_ENV = 'production';
      expect(isProduction()).toBe(true);
    });

    it('should return false when NODE_ENV is not production', () => {
      process.env.NODE_ENV = 'development';
      expect(isProduction()).toBe(false);
    });
  });

  describe('isDevelopment', () => {
    it('should return true when NODE_ENV is development', () => {
      process.env.NODE_ENV = 'development';
      expect(isDevelopment()).toBe(true);
    });

    it('should return false when NODE_ENV is not development', () => {
      process.env.NODE_ENV = 'production';
      expect(isDevelopment()).toBe(false);
    });
  });
});
