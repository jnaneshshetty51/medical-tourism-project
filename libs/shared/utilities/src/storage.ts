import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { BucketType, DeleteFileOptions, PresignedUrlOptions, UploadOptions } from '@medical-tourism-project/shared-api-contracts';

// Initialize AWS S3 client
const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
    ...(process.env.AWS_ENDPOINT && {
        endpoint: process.env.AWS_ENDPOINT,
        forcePathStyle: true, // Required for S3-compatible services
    }),
});

// Bucket configuration
const BUCKETS: Record<BucketType, string> = {
    documents: process.env.AWS_S3_BUCKET_DOCUMENTS || process.env.AWS_S3_BUCKET || 'medical-tourism-documents',
    images: process.env.AWS_S3_BUCKET_IMAGES || process.env.AWS_S3_BUCKET || 'medical-tourism-images',
    avatars: process.env.AWS_S3_BUCKET_AVATARS || process.env.AWS_S3_BUCKET || 'medical-tourism-avatars',
};

// Get S3 URL for a file
function getS3Url(bucketName: string, fileName: string): string {
    if (process.env.AWS_CLOUDFRONT_URL) {
        // Use CloudFront URL if configured
        return `${process.env.AWS_CLOUDFRONT_URL}/${bucketName}/${fileName}`;
    }
    
    // Use S3 URL
    const region = process.env.AWS_REGION || 'us-east-1';
    if (process.env.AWS_ENDPOINT) {
        // Custom endpoint (e.g., DigitalOcean Spaces, Wasabi)
        return `${process.env.AWS_ENDPOINT}/${bucketName}/${fileName}`;
    }
    return `https://${bucketName}.s3.${region}.amazonaws.com/${fileName}`;
}

/**
 * Check if bucket exists (S3 buckets must be created via AWS Console or CLI)
 */
export async function checkBucketExists(bucketName: string): Promise<boolean> {
    try {
        // Try to list objects in the bucket (this will fail if bucket doesn't exist)
        const listCommand = new ListObjectsV2Command({
            Bucket: bucketName,
            MaxKeys: 1,
        });
        await s3Client.send(listCommand);
        return true;
    } catch (error: any) {
        // Check if error is due to bucket not existing
        if (error.name === 'NoSuchBucket' || error.$metadata?.httpStatusCode === 404) {
            return false;
        }
        // Other errors (like access denied) - assume bucket exists but we can't access it
        // This is better than failing completely
        return true;
    }
}

/**
 * Upload a file to AWS S3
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
        
        // Check if bucket exists (buckets should be created via AWS Console/CLI)
        const bucketExists = await checkBucketExists(bucketName);
        if (!bucketExists) {
            console.warn(`Bucket ${bucketName} does not exist. Please create it via AWS Console or CLI.`);
        }

        // Upload the file
        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: fileBuffer,
            ContentType: mimeType,
            Metadata: metadata,
        });

        const response = await s3Client.send(command);
        
        // Generate the URL
        const url = getS3Url(bucketName, fileName);

        return {
            url,
            etag: response.ETag || '',
        };
    } catch (error) {
        console.error('Error uploading file to S3:', error);
        throw error;
    }
}

/**
 * Delete a file from AWS S3
 */
export async function deleteFile(options: DeleteFileOptions): Promise<void> {
    try {
        const bucketName = BUCKETS[options.bucket];
        const command = new DeleteObjectCommand({
            Bucket: bucketName,
            Key: options.fileName,
        });
        await s3Client.send(command);
        console.log(`File ${options.fileName} deleted from ${bucketName}`);
    } catch (error) {
        console.error('Error deleting file from S3:', error);
        throw error;
    }
}

/**
 * Generate a presigned URL for secure file access
 */
export async function getPresignedUrl(options: PresignedUrlOptions): Promise<string> {
    try {
        const bucketName = BUCKETS[options.bucket];
        const expirySeconds = options.expirySeconds || 3600; // Default 1 hour

        const command = new GetObjectCommand({
            Bucket: bucketName,
            Key: options.fileName,
        });

        const url = await getSignedUrl(s3Client, command, { expiresIn: expirySeconds });
        return url;
    } catch (error) {
        console.error('Error generating presigned URL:', error);
        throw error;
    }
}

/**
 * List files in a bucket
 */
export async function listFiles(bucket: BucketType, prefix?: string): Promise<any[]> {
    try {
        const bucketName = BUCKETS[bucket];
        const files: any[] = [];
        let continuationToken: string | undefined;

        do {
            const command = new ListObjectsV2Command({
                Bucket: bucketName,
                Prefix: prefix,
                ContinuationToken: continuationToken,
            });

            const response = await s3Client.send(command);
            
            if (response.Contents) {
                files.push(...response.Contents.map(item => ({
                    name: item.Key,
                    size: item.Size,
                    lastModified: item.LastModified,
                    etag: item.ETag,
                })));
            }

            continuationToken = response.NextContinuationToken;
        } while (continuationToken);

        return files;
    } catch (error) {
        console.error('Error listing files from S3:', error);
        throw error;
    }
}

/**
 * Get file metadata
 */
export async function getFileMetadata(
    bucket: BucketType,
    fileName: string
): Promise<{
    size: number;
    lastModified: Date;
    etag?: string;
    contentType?: string;
    metadata?: Record<string, string>;
}> {
    try {
        const bucketName = BUCKETS[bucket];
        const command = new HeadObjectCommand({
            Bucket: bucketName,
            Key: fileName,
        });

        const response = await s3Client.send(command);
        
        return {
            size: response.ContentLength || 0,
            lastModified: response.LastModified || new Date(),
            etag: response.ETag,
            contentType: response.ContentType,
            metadata: response.Metadata,
        };
    } catch (error) {
        console.error('Error getting file metadata:', error);
        throw error;
    }
}

/**
 * Validate file type
 */
export function validateFileType(mimeType: string, allowedTypes: string[]): boolean {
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

export { s3Client, BUCKETS };
