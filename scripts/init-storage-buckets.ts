#!/usr/bin/env tsx

/**
 * Verify AWS S3 Storage Buckets
 * 
 * This script verifies that all required S3 buckets exist
 * Note: Buckets must be created via AWS Console or CLI
 * Run with: npx tsx scripts/init-storage-buckets.ts
 */

import { s3Client, BUCKETS, checkBucketExists } from '@medical-tourism-project/shared-utilities';
import { ListBucketsCommand } from '@aws-sdk/client-s3';

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
};

function log(message: string, color: string = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

function logSuccess(message: string) {
    log(`✅ ${message}`, colors.green);
}

function logError(message: string) {
    log(`❌ ${message}`, colors.red);
}

function logInfo(message: string) {
    log(`ℹ️  ${message}`, colors.cyan);
}

function logWarning(message: string) {
    log(`⚠️  ${message}`, colors.yellow);
}

async function verifyBucket(bucketName: string): Promise<boolean> {
    try {
        const exists = await checkBucketExists(bucketName);
        if (exists) {
            logSuccess(`Bucket '${bucketName}' exists`);
            return true;
        } else {
            logWarning(`Bucket '${bucketName}' does not exist`);
            const region = process.env.AWS_REGION || 'us-east-1';
            logInfo(`Create it with: aws s3 mb s3://${bucketName} --region ${region}`);
            return false;
        }
    } catch (error: any) {
        logError(`Failed to verify bucket '${bucketName}': ${error.message}`);
        return false;
    }
}

async function main() {
    log('\n🪣 Verifying AWS S3 Storage Buckets', colors.cyan);
    log('='.repeat(50), colors.cyan);

    try {
        // Test connection
        log('\n📡 Testing AWS S3 connection...', colors.blue);
        const command = new ListBucketsCommand({});
        const response = await s3Client.send(command);
        logSuccess('AWS S3 connection successful');
        logInfo(`Found ${response.Buckets?.length || 0} bucket(s) in your account`);

        // Verify buckets
        log('\n📦 Verifying required buckets...', colors.blue);
        logWarning('Note: Buckets must be created via AWS Console or CLI');
        
        const buckets = [
            { name: BUCKETS.documents, type: 'documents', policy: 'private' },
            { name: BUCKETS.images, type: 'images', policy: 'public-read' },
            { name: BUCKETS.avatars, type: 'avatars', policy: 'public-read' },
        ];

        let allExist = true;
        for (const bucket of buckets) {
            const exists = await verifyBucket(bucket.name);
            if (!exists) {
                allExist = false;
            }
            logInfo(`Policy: ${bucket.policy}`);
        }

        if (!allExist) {
            log('\n📋 Bucket Creation Commands:', colors.blue);
            const region = process.env.AWS_REGION || 'us-east-1';
            for (const bucket of buckets) {
                if (!(await checkBucketExists(bucket.name))) {
                    logInfo(`aws s3 mb s3://${bucket.name} --region ${region}`);
                    if (bucket.policy === 'public-read') {
                        logInfo(`aws s3api put-bucket-policy --bucket ${bucket.name} --policy '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject","Resource":"arn:aws:s3:::${bucket.name}/*"}]}'`);
                    }
                }
            }
        }

        log('\n✅ Bucket verification complete!', colors.green);
        
        if (!allExist) {
            logWarning('Some buckets are missing. Please create them using the commands above.');
            process.exit(1);
        }
    } catch (error: any) {
        logError(`Failed to verify buckets: ${error.message}`);
        logError('Make sure AWS credentials are set correctly in environment variables');
        logInfo('Required: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION');
        process.exit(1);
    }
}

main().catch((error) => {
    logError(`Fatal error: ${error.message}`);
    console.error(error);
    process.exit(1);
});
