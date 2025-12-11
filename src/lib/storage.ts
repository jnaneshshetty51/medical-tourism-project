import * as Minio from 'minio';
import { BucketType, DeleteFileOptions, PresignedUrlOptions } from '@/types/storage';

// Initialize MinIO client
const minioClient = new Minio.Client({
    endPoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: parseInt(process.env.MINIO_PORT || '9000'),
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
    secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

// Bucket configuration
const BUCKETS = {
    documents: process.env.MINIO_BUCKET_DOCUMENTS || 'documents',
    images: process.env.MINIO_BUCKET_IMAGES || 'images',
    avatars: process.env.MINIO_BUCKET_AVATARS || 'avatars',
};

/**
 * Ensure bucket exists, create if it doesn't
 */
async function ensureBucket(bucketName: string): Promise<void> {
    try {
        const exists = await minioClient.bucketExists(bucketName);
        if (!exists) {
            await minioClient.makeBucket(bucketName, 'us-east-1');
            console.log(`Bucket ${bucketName} created successfully`);
        }
    } catch (error) {
        console.error(`Error ensuring bucket ${bucketName}:`, error);
        throw error;
    }
}

/**
 * Upload a file to MinIO
 */
export async function uploadFile(
    bucket: BucketType,
    fileName: string,
    fileBuffer: Buffer,
    mimeType: string,
    metadata?: Record<string, string>
): Promise<{ url: string; etag: string }> {
    try {
        const bucketName = BUCKETS[bucket];
        await ensureBucket(bucketName);

        // Upload the file
        const uploadInfo = await minioClient.putObject(
            bucketName,
            fileName,
            fileBuffer,
            fileBuffer.length,
            {
                'Content-Type': mimeType,
                ...metadata,
            }
        );

        // Generate the URL
        const protocol = process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http';
        const port = process.env.MINIO_PORT ? `:${process.env.MINIO_PORT}` : '';
        const url = `${protocol}://${process.env.MINIO_ENDPOINT}${port}/${bucketName}/${fileName}`;

        return {
            url,
            etag: uploadInfo.etag,
        };
    } catch (error) {
        console.error('Error uploading file to MinIO:', error);
        throw error;
    }
}

/**
 * Delete a file from MinIO
 */
export async function deleteFile(options: DeleteFileOptions): Promise<void> {
    try {
        const bucketName = BUCKETS[options.bucket];
        await minioClient.removeObject(bucketName, options.fileName);
        console.log(`File ${options.fileName} deleted from ${bucketName}`);
    } catch (error) {
        console.error('Error deleting file from MinIO:', error);
        throw error;
    }
}

/**
 * Generate a presigned URL for secure file access
 */
export async function getPresignedUrl(
    options: PresignedUrlOptions
): Promise<string> {
    try {
        const bucketName = BUCKETS[options.bucket];
        const expirySeconds = options.expirySeconds || 3600; // Default 1 hour

        const url = await minioClient.presignedGetObject(
            bucketName,
            options.fileName,
            expirySeconds
        );

        return url;
    } catch (error) {
        console.error('Error generating presigned URL:', error);
        throw error;
    }
}

/**
 * List files in a bucket
 */
export async function listFiles(
    bucket: BucketType,
    prefix?: string
): Promise<any[]> {
    try {
        const bucketName = BUCKETS[bucket];
        const stream = minioClient.listObjects(bucketName, prefix, true);

        const files: any[] = [];
        return new Promise((resolve, reject) => {
            stream.on('data', (obj) => files.push(obj));
            stream.on('error', reject);
            stream.on('end', () => resolve(files));
        });
    } catch (error) {
        console.error('Error listing files from MinIO:', error);
        throw error;
    }
}

/**
 * Get file metadata
 */
export async function getFileMetadata(
    bucket: BucketType,
    fileName: string
): Promise<Minio.BucketItemStat> {
    try {
        const bucketName = BUCKETS[bucket];
        const stat = await minioClient.statObject(bucketName, fileName);
        return stat;
    } catch (error) {
        console.error('Error getting file metadata:', error);
        throw error;
    }
}

/**
 * Validate file type
 */
export function validateFileType(
    mimeType: string,
    allowedTypes: string[]
): boolean {
    return allowedTypes.some((type) => {
        if (type.endsWith('/*')) {
            const category = type.split('/')[0];
            return mimeType.startsWith(category + '/');
        }
        return mimeType === type;
    });
}

/**
 * Validate file size
 */
export function validateFileSize(size: number, maxSize: number): boolean {
    return size <= maxSize;
}

/**
 * Generate a unique file name
 */
export function generateFileName(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const extension = originalName.split('.').pop();
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '-');

    return `${sanitizedName}-${timestamp}-${random}.${extension}`;
}

export { minioClient, BUCKETS };
