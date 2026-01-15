export interface UploadResponse {
    success: boolean;
    url?: string;
    fileName?: string;
    fileSize?: number;
    mimeType?: string;
    error?: string;
}
export interface FileMetadata {
    fileName: string;
    fileSize: number;
    mimeType: string;
    uploadedAt: Date;
    uploadedBy?: string;
}
export interface BucketConfig {
    documents: string;
    images: string;
    avatars: string;
}
export type BucketType = keyof BucketConfig;
export interface UploadOptions {
    bucket: BucketType;
    fileName?: string;
    maxSize?: number;
    allowedTypes?: string[];
}
export interface DeleteFileOptions {
    bucket: BucketType;
    fileName: string;
}
export interface PresignedUrlOptions {
    bucket: BucketType;
    fileName: string;
    expirySeconds?: number;
}
//# sourceMappingURL=types.d.ts.map