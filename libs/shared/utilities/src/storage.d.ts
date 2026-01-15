import { BucketType, DeleteFileOptions, PresignedUrlOptions } from '@medical-tourism-project/shared-api-contracts';
declare const s3Client: any;
declare const BUCKETS: Record<BucketType, string>;
/**
 * Check if bucket exists (S3 buckets must be created via AWS Console or CLI)
 */
export declare function checkBucketExists(bucketName: string): Promise<boolean>;
/**
 * Upload a file to AWS S3
 */
export declare function uploadFile(bucket: BucketType, fileName: string, fileBuffer: Buffer, mimeType: string, metadata?: Record<string, string>): Promise<{
    url: string;
    etag: string;
}>;
/**
 * Delete a file from AWS S3
 */
export declare function deleteFile(options: DeleteFileOptions): Promise<void>;
/**
 * Generate a presigned URL for secure file access
 */
export declare function getPresignedUrl(options: PresignedUrlOptions): Promise<string>;
/**
 * List files in a bucket
 */
export declare function listFiles(bucket: BucketType, prefix?: string): Promise<any[]>;
/**
 * Get file metadata
 */
export declare function getFileMetadata(bucket: BucketType, fileName: string): Promise<{
    size: number;
    lastModified: Date;
    etag?: string;
    contentType?: string;
    metadata?: Record<string, string>;
}>;
/**
 * Validate file type
 */
export declare function validateFileType(mimeType: string, allowedTypes: string[]): boolean;
/**
 * Validate file size
 */
export declare function validateFileSize(size: number, maxSize: number): boolean;
/**
 * Generate a unique file name
 */
export declare function generateFileName(originalName: string): string;
export { s3Client, BUCKETS };
//# sourceMappingURL=storage.d.ts.map