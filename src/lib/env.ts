/**
 * Environment variable validation
 * Ensures required environment variables are set in production
 */

const REQUIRED_ENV_VARS = [
    'NEXTAUTH_SECRET',
    'NEXTAUTH_URL',
    'DATABASE_URL',
] as const;

const OPTIONAL_ENV_VARS = [
    'AWS_REGION',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_S3_BUCKET_DOCUMENTS',
    'AWS_S3_BUCKET_IMAGES',
    'AWS_S3_BUCKET_AVATARS',
    'AWS_CLOUDFRONT_URL',
    'RESEND_API_KEY',
    'RAZORPAY_KEY_ID',
    'RAZORPAY_KEY_SECRET',
    'TWILIO_ACCOUNT_SID',
    'TWILIO_AUTH_TOKEN',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'FACEBOOK_CLIENT_ID',
    'FACEBOOK_CLIENT_SECRET',
    'COGNITO_CLIENT_ID',
    'COGNITO_CLIENT_SECRET',
    'COGNITO_ISSUER',
] as const;

/**
 * Validate that all required environment variables are set
 * Throws an error in production if any are missing
 */
export function validateEnv(): void {
    if (process.env.NODE_ENV !== 'production') {
        // In development, just warn about missing variables
        const missing = REQUIRED_ENV_VARS.filter(key => !process.env[key]);
        if (missing.length > 0) {
            console.warn(`⚠️  Warning: Missing environment variables: ${missing.join(', ')}`);
        }
        return;
    }

    // In production, throw error if required variables are missing
    const missing = REQUIRED_ENV_VARS.filter(key => !process.env[key]);

    if (missing.length > 0) {
        throw new Error(
            `❌ Missing required environment variables: ${missing.join(', ')}\n` +
            `Please set these variables before deploying to production.`
        );
    }

    // Validate NEXTAUTH_SECRET strength in production
    if (process.env.NEXTAUTH_SECRET) {
        if (process.env.NEXTAUTH_SECRET.length < 32) {
            throw new Error(
                '❌ NEXTAUTH_SECRET must be at least 32 characters long in production.\n' +
                'Generate a secure secret with: openssl rand -base64 32'
            );
        }

        if (process.env.NEXTAUTH_SECRET === 'development-secret-change-in-production') {
            throw new Error(
                '❌ NEXTAUTH_SECRET cannot be the default development secret in production.\n' +
                'Please set a secure secret before deploying.'
            );
        }
    }

    // Validate NEXTAUTH_URL format
    if (process.env.NEXTAUTH_URL) {
        try {
            const url = new URL(process.env.NEXTAUTH_URL);
            if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') {
                console.warn(
                    '⚠️  Warning: NEXTAUTH_URL should use HTTPS in production. ' +
                    `Current: ${process.env.NEXTAUTH_URL}`
                );
            }
        } catch (error) {
            throw new Error(
                `❌ Invalid NEXTAUTH_URL format: ${process.env.NEXTAUTH_URL}\n` +
                'Please provide a valid URL (e.g., https://yourdomain.com)'
            );
        }
    }

    console.log('✅ Environment variables validated successfully');
}

/**
 * Get environment variable with type safety
 */
export function getEnv(key: typeof REQUIRED_ENV_VARS[number]): string;
export function getEnv(key: typeof OPTIONAL_ENV_VARS[number]): string | undefined;
export function getEnv(key: string): string | undefined {
    return process.env[key];
}

/**
 * Check if we're in production
 */
export function isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
}

/**
 * Check if we're in development
 */
export function isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development';
}

