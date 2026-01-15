"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BUCKETS = exports.s3Client = void 0;
exports.checkBucketExists = checkBucketExists;
exports.uploadFile = uploadFile;
exports.deleteFile = deleteFile;
exports.getPresignedUrl = getPresignedUrl;
exports.listFiles = listFiles;
exports.getFileMetadata = getFileMetadata;
exports.validateFileType = validateFileType;
exports.validateFileSize = validateFileSize;
exports.generateFileName = generateFileName;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
// Initialize AWS S3 client
const s3Client = new client_s3_1.S3Client({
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
exports.s3Client = s3Client;
// Bucket configuration
const BUCKETS = {
    documents: process.env.AWS_S3_BUCKET_DOCUMENTS || process.env.AWS_S3_BUCKET || 'medical-tourism-documents',
    images: process.env.AWS_S3_BUCKET_IMAGES || process.env.AWS_S3_BUCKET || 'medical-tourism-images',
    avatars: process.env.AWS_S3_BUCKET_AVATARS || process.env.AWS_S3_BUCKET || 'medical-tourism-avatars',
};
exports.BUCKETS = BUCKETS;
// Get S3 URL for a file
function getS3Url(bucketName, fileName) {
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
async function checkBucketExists(bucketName) {
    try {
        const command = new client_s3_1.HeadObjectCommand({
            Bucket: bucketName,
            Key: '.bucket-check', // Try to access a non-existent key
        });
        await s3Client.send(command);
        return true;
    }
    catch (error) {
        if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
            // Bucket might exist but key doesn't, try listing
            try {
                const listCommand = new client_s3_1.ListObjectsV2Command({
                    Bucket: bucketName,
                    MaxKeys: 1,
                });
                await s3Client.send(listCommand);
                return true;
            }
            catch {
                return false;
            }
        }
        return false;
    }
}
/**
 * Upload a file to AWS S3
 */
async function uploadFile(bucket, fileName, fileBuffer, mimeType, metadata) {
    try {
        const bucketName = BUCKETS[bucket];
        // Check if bucket exists (buckets should be created via AWS Console/CLI)
        const bucketExists = await checkBucketExists(bucketName);
        if (!bucketExists) {
            console.warn(`Bucket ${bucketName} does not exist. Please create it via AWS Console or CLI.`);
        }
        // Upload the file
        const command = new client_s3_1.PutObjectCommand({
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
    }
    catch (error) {
        console.error('Error uploading file to S3:', error);
        throw error;
    }
}
/**
 * Delete a file from AWS S3
 */
async function deleteFile(options) {
    try {
        const bucketName = BUCKETS[options.bucket];
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket: bucketName,
            Key: options.fileName,
        });
        await s3Client.send(command);
        console.log(`File ${options.fileName} deleted from ${bucketName}`);
    }
    catch (error) {
        console.error('Error deleting file from S3:', error);
        throw error;
    }
}
/**
 * Generate a presigned URL for secure file access
 */
async function getPresignedUrl(options) {
    try {
        const bucketName = BUCKETS[options.bucket];
        const expirySeconds = options.expirySeconds || 3600; // Default 1 hour
        const command = new client_s3_1.GetObjectCommand({
            Bucket: bucketName,
            Key: options.fileName,
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(s3Client, command, { expiresIn: expirySeconds });
        return url;
    }
    catch (error) {
        console.error('Error generating presigned URL:', error);
        throw error;
    }
}
/**
 * List files in a bucket
 */
async function listFiles(bucket, prefix) {
    try {
        const bucketName = BUCKETS[bucket];
        const files = [];
        let continuationToken;
        do {
            const command = new client_s3_1.ListObjectsV2Command({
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
    }
    catch (error) {
        console.error('Error listing files from S3:', error);
        throw error;
    }
}
/**
 * Get file metadata
 */
async function getFileMetadata(bucket, fileName) {
    try {
        const bucketName = BUCKETS[bucket];
        const command = new client_s3_1.HeadObjectCommand({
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
    }
    catch (error) {
        console.error('Error getting file metadata:', error);
        throw error;
    }
}
/**
 * Validate file type
 */
function validateFileType(mimeType, allowedTypes) {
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
function validateFileSize(size, maxSize) {
    return size <= maxSize;
}
/**
 * Generate a unique file name
 */
function generateFileName(originalName) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const extension = originalName.split('.').pop();
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '-');
    return `${sanitizedName}-${timestamp}-${random}.${extension}`;
}
//# sourceMappingURL=storage.js.map