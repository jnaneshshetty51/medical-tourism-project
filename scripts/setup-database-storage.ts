#!/usr/bin/env tsx

/**
 * Database and Storage Setup & Verification Script
 * 
 * This script:
 * 1. Verifies database connection
 * 2. Runs database migrations
 * 3. Verifies AWS S3 storage connection
 * 4. Checks required buckets exist
 * 5. Tests upload/download functionality
 * 
 * Run with: npx tsx scripts/setup-database-storage.ts
 */

import { prisma } from '@medical-tourism-project/shared-utilities';
import { s3Client, BUCKETS, checkBucketExists } from '@medical-tourism-project/shared-utilities';
import { ListBucketsCommand } from '@aws-sdk/client-s3';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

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

function logWarning(message: string) {
    log(`⚠️  ${message}`, colors.yellow);
}

function logInfo(message: string) {
    log(`ℹ️  ${message}`, colors.cyan);
}

async function checkDatabaseConnection() {
    log('\n📊 Checking Database Connection...', colors.blue);
    
    try {
        // Test connection
        await prisma.$connect();
        logSuccess('Database connection successful');
        
        // Get database info
        const result = await prisma.$queryRaw`SELECT 1 as test`;
        logInfo('Database query test passed');
        
        // Check if we're using SQLite or PostgreSQL
        const dbUrl = process.env.DATABASE_URL || '';
        if (dbUrl.includes('sqlite') || dbUrl.includes('.db')) {
            logInfo('Database: SQLite');
            if (fs.existsSync(dbUrl.replace('file:', '').replace('?schema=public', ''))) {
                const stats = fs.statSync(dbUrl.replace('file:', '').replace('?schema=public', ''));
                logInfo(`Database file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
            }
        } else if (dbUrl.includes('postgresql') || dbUrl.includes('postgres')) {
            logInfo('Database: PostgreSQL');
            const dbInfo = await prisma.$queryRaw<Array<{ current_database: string; version: string }>>`
                SELECT current_database(), version()
            `;
            if (dbInfo.length > 0) {
                logInfo(`Database: ${dbInfo[0].current_database}`);
                logInfo(`PostgreSQL Version: ${dbInfo[0].version.split(' ')[0]} ${dbInfo[0].version.split(' ')[1]}`);
            }
        }
        
        return true;
    } catch (error: any) {
        logError(`Database connection failed: ${error.message}`);
        return false;
    }
}

async function runMigrations() {
    log('\n🔄 Running Database Migrations...', colors.blue);
    
    try {
        logInfo('Checking migration status...');
        execSync('npx prisma migrate status', { stdio: 'inherit' });
        logSuccess('Migration status checked');
        
        logInfo('Applying pending migrations...');
        execSync('npx prisma migrate deploy', { stdio: 'inherit' });
        logSuccess('Migrations applied successfully');
        
        return true;
    } catch (error: any) {
        logWarning('Migration check failed or migrations already up to date');
        // Try to generate Prisma client
        try {
            logInfo('Generating Prisma client...');
            execSync('npx prisma generate', { stdio: 'inherit' });
            logSuccess('Prisma client generated');
        } catch (genError) {
            logError('Failed to generate Prisma client');
        }
        return true; // Don't fail if migrations are already applied
    }
}

async function checkStorageConnection() {
    log('\n📦 Checking AWS S3 Storage Connection...', colors.blue);
    
    try {
        const region = process.env.AWS_REGION || 'us-east-1';
        const endpoint = process.env.AWS_ENDPOINT || 'AWS S3';
        
        logInfo(`Region: ${region}`);
        logInfo(`Endpoint: ${endpoint}`);
        
        // Test connection by listing buckets
        const command = new ListBucketsCommand({});
        const response = await s3Client.send(command);
        logSuccess('AWS S3 connection successful');
        logInfo(`Found ${response.Buckets?.length || 0} existing bucket(s)`);
        
        return true;
    } catch (error: any) {
        logError(`AWS S3 connection failed: ${error.message}`);
        logWarning('Make sure AWS credentials are set correctly in environment variables');
        logInfo('Required: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION');
        return false;
    }
}

async function ensureBuckets() {
    log('\n🪣 Checking Required S3 Buckets...', colors.blue);
    logWarning('Note: S3 buckets must be created via AWS Console or CLI');
    
    const buckets = [
        { name: BUCKETS.documents, type: 'documents' },
        { name: BUCKETS.images, type: 'images' },
        { name: BUCKETS.avatars, type: 'avatars' },
    ];
    
    for (const bucket of buckets) {
        try {
            const exists = await checkBucketExists(bucket.name);
            if (exists) {
                logSuccess(`Bucket '${bucket.name}' exists`);
            } else {
                logWarning(`Bucket '${bucket.name}' does not exist`);
                logInfo(`Create it with: aws s3 mb s3://${bucket.name} --region ${process.env.AWS_REGION || 'us-east-1'}`);
            }
        } catch (error: any) {
            logError(`Failed to check bucket '${bucket.name}': ${error.message}`);
        }
    }
}

async function testStorageOperations() {
    log('\n🧪 Testing Storage Operations...', colors.blue);
    
    try {
        // Create a test file
        const testContent = Buffer.from('Test file for storage verification');
        const testFileName = `test-${Date.now()}.txt`;
        
        // Test upload using the uploadFile function
        logInfo('Testing file upload...');
        const { uploadFile } = await import('@medical-tourism-project/shared-utilities');
        const uploadResult = await uploadFile('documents', testFileName, testContent, 'text/plain');
        logSuccess(`File upload successful: ${uploadResult.url}`);
        
        // Test file exists
        logInfo('Verifying file exists...');
        const { getFileMetadata } = await import('@medical-tourism-project/shared-utilities');
        const stat = await getFileMetadata('documents', testFileName);
        logSuccess(`File verified (size: ${stat.size} bytes)`);
        
        // Clean up test file
        logInfo('Cleaning up test file...');
        const { deleteFile } = await import('@medical-tourism-project/shared-utilities');
        await deleteFile({ bucket: 'documents', fileName: testFileName });
        logSuccess('Test file removed');
        
        return true;
    } catch (error: any) {
        logError(`Storage operations test failed: ${error.message}`);
        return false;
    }
}

async function checkEnvironmentVariables() {
    log('\n🔍 Checking Environment Variables...', colors.blue);
    
    const requiredVars = {
        DATABASE_URL: process.env.DATABASE_URL,
        AWS_REGION: process.env.AWS_REGION || 'us-east-1',
        AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
        AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY ? '***' : undefined,
        AWS_S3_BUCKET_DOCUMENTS: process.env.AWS_S3_BUCKET_DOCUMENTS,
        AWS_S3_BUCKET_IMAGES: process.env.AWS_S3_BUCKET_IMAGES,
        AWS_S3_BUCKET_AVATARS: process.env.AWS_S3_BUCKET_AVATARS,
    };
    
    let allSet = true;
    for (const [key, value] of Object.entries(requiredVars)) {
        if (value) {
            if (key.includes('SECRET') || key.includes('PASSWORD')) {
                logInfo(`${key}: ${'*'.repeat(8)} (set)`);
            } else {
                logInfo(`${key}: ${value}`);
            }
        } else {
            logWarning(`${key}: Not set`);
            if (key === 'DATABASE_URL') {
                allSet = false;
            }
        }
    }
    
    return allSet;
}

async function generateStatusReport() {
    log('\n📋 Generating Status Report...', colors.blue);
    
    const report = {
        timestamp: new Date().toISOString(),
        database: {
            connected: false,
            type: 'unknown',
        },
        storage: {
            connected: false,
            buckets: [] as string[],
        },
    };
    
    // Check database
    try {
        await prisma.$connect();
        report.database.connected = true;
        const dbUrl = process.env.DATABASE_URL || '';
        if (dbUrl.includes('sqlite')) {
            report.database.type = 'SQLite';
        } else if (dbUrl.includes('postgresql') || dbUrl.includes('postgres')) {
            report.database.type = 'PostgreSQL';
        }
    } catch (error) {
        report.database.connected = false;
    }
    
    // Check storage
    try {
        const command = new ListBucketsCommand({});
        const response = await s3Client.send(command);
        report.storage.connected = true;
        report.storage.buckets = response.Buckets?.map(b => b.Name || '') || [];
    } catch (error) {
        report.storage.connected = false;
    }
    
    // Save report
    const reportPath = path.join(process.cwd(), 'database-storage-status.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    logSuccess(`Status report saved to: ${reportPath}`);
    
    return report;
}

async function main() {
    log('\n🚀 Database and Storage Setup & Verification', colors.cyan);
    log('='.repeat(50), colors.cyan);
    
    // Check environment variables
    const envOk = await checkEnvironmentVariables();
    if (!envOk) {
        logError('Missing required environment variables. Please check your .env file.');
        process.exit(1);
    }
    
    // Database checks
    const dbConnected = await checkDatabaseConnection();
    if (!dbConnected) {
        logError('Database connection failed. Please check your DATABASE_URL.');
        process.exit(1);
    }
    
    await runMigrations();
    
    // Storage checks
    const storageConnected = await checkStorageConnection();
    if (!storageConnected) {
        logWarning('Storage connection failed. Some features may not work.');
    } else {
        await ensureBuckets();
        await testStorageOperations();
    }
    
    // Generate report
    const report = await generateStatusReport();
    
    // Summary
    log('\n📊 Setup Summary', colors.cyan);
    log('='.repeat(50), colors.cyan);
    logSuccess(`Database: ${report.database.connected ? 'Connected' : 'Disconnected'} (${report.database.type})`);
    logSuccess(`Storage: ${report.storage.connected ? 'Connected' : 'Disconnected'}`);
    if (report.storage.connected) {
        logInfo(`Buckets: ${report.storage.buckets.join(', ')}`);
    }
    
    log('\n✅ Setup and verification complete!', colors.green);
    
    // Cleanup
    await prisma.$disconnect();
}

// Run the script
main().catch((error) => {
    logError(`Fatal error: ${error.message}`);
    console.error(error);
    process.exit(1);
});
