// MinIO Client Configuration for File Storage
import { Client } from 'minio';

const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000'),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

const BUCKET_NAME = process.env.MINIO_BUCKET || 'astraveda-files';

// Ensure bucket exists
export async function ensureBucket(): Promise<void> {
  try {
    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
      console.log(`Bucket ${BUCKET_NAME} created successfully`);
      
      // Set public read policy for the bucket
      const policy = {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: ['*'] },
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`],
          },
        ],
      };
      await minioClient.setBucketPolicy(BUCKET_NAME, JSON.stringify(policy));
      console.log(`Bucket ${BUCKET_NAME} policy set to public read`);
    }
  } catch (error) {
    console.error('Error ensuring bucket exists:', error);
    throw error;
  }
}

// Upload file to MinIO
export async function uploadFile(
  file: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  try {
    await ensureBucket();
    
    // Add timestamp to filename to avoid conflicts
    const timestamp = Date.now();
    const uniqueFileName = `${timestamp}_${fileName}`;
    
    await minioClient.putObject(BUCKET_NAME, uniqueFileName, file, file.length, {
      'Content-Type': contentType,
    });
    
    console.log(`File uploaded successfully: ${uniqueFileName}`);
    
    // Return public URL
    return getFileUrl(uniqueFileName);
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error('Failed to upload file');
  }
}

// Get public file URL
export function getFileUrl(fileName: string): string {
  const publicUrl = process.env.NEXT_PUBLIC_MINIO_URL || 'http://localhost:9000';
  return `${publicUrl}/${BUCKET_NAME}/${fileName}`;
}

// Get presigned URL (for private files)
export async function getPresignedUrl(
  fileName: string,
  expirySeconds: number = 3600
): Promise<string> {
  try {
    const url = await minioClient.presignedGetObject(
      BUCKET_NAME,
      fileName,
      expirySeconds
    );
    return url;
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    throw new Error('Failed to generate download URL');
  }
}

// Delete file from MinIO
export async function deleteFile(fileName: string): Promise<void> {
  try {
    await minioClient.removeObject(BUCKET_NAME, fileName);
    console.log(`File deleted successfully: ${fileName}`);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw new Error('Failed to delete file');
  }
}

// List files in bucket
export async function listFiles(prefix: string = ''): Promise<any[]> {
  try {
    const stream = minioClient.listObjects(BUCKET_NAME, prefix, true);
    const files: any[] = [];
    
    return new Promise((resolve, reject) => {
      stream.on('data', (obj) => files.push(obj));
      stream.on('error', reject);
      stream.on('end', () => resolve(files));
    });
  } catch (error) {
    console.error('Error listing files:', error);
    throw new Error('Failed to list files');
  }
}

// Get file stats
export async function getFileStats(fileName: string): Promise<any> {
  try {
    const stat = await minioClient.statObject(BUCKET_NAME, fileName);
    return stat;
  } catch (error) {
    console.error('Error getting file stats:', error);
    throw new Error('File not found');
  }
}

export default minioClient;

