/**
 * Environment variable validation
 * Ensures required environment variables are set in production
 */
declare const REQUIRED_ENV_VARS: readonly ["NEXTAUTH_SECRET", "NEXTAUTH_URL", "DATABASE_URL"];
declare const OPTIONAL_ENV_VARS: readonly ["MINIO_ENDPOINT", "MINIO_PORT", "MINIO_USE_SSL", "MINIO_ACCESS_KEY", "MINIO_SECRET_KEY", "RESEND_API_KEY", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET"];
/**
 * Validate that all required environment variables are set
 * Throws an error in production if any are missing
 */
export declare function validateEnv(): void;
/**
 * Get environment variable with type safety
 */
export declare function getEnv(key: typeof REQUIRED_ENV_VARS[number]): string;
export declare function getEnv(key: typeof OPTIONAL_ENV_VARS[number]): string | undefined;
/**
 * Check if we're in production
 */
export declare function isProduction(): boolean;
/**
 * Check if we're in development
 */
export declare function isDevelopment(): boolean;
export {};
//# sourceMappingURL=env.d.ts.map