import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
  testPathIgnorePatterns: ['/node_modules/', '/__tests__/helpers.ts', '/__tests__/setup.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: {
        esModuleInterop: true,
        moduleResolution: 'node',
      },
    }],
  },
  moduleNameMapper: {
    '^@medical-tourism-project/shared-auth$': '<rootDir>/../../libs/shared/auth/src',
    '^@medical-tourism-project/shared-constants$': '<rootDir>/../../libs/shared/constants/src',
    '^@medical-tourism-project/shared-utilities$': '<rootDir>/../../libs/shared/utilities/src',
    '^@medical-tourism-project/shared-validation$': '<rootDir>/../../libs/shared/validation/src',
    '^@medical-tourism-project/shared-api-contracts$': '<rootDir>/../../libs/shared/api-contracts/src',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts',
    '!src/test-routes.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  testTimeout: 10000,
  verbose: true,
};

export default config;
