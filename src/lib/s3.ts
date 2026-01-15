// AWS S3 Client Configuration for File Storage
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
  ...(process.env.AWS_ENDPOINT && {
    endpoint: process.env.AWS_ENDPOINT,
    forcePathStyle: true,
  }),
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'medical-tourism-files';

// Get S3 URL for a file
function getS3Url(fileName: string): string {
  if (process.env.AWS_CLOUDFRONT_URL) {
    return `${process.env.AWS_CLOUDFRONT_URL}/${fileName}`;
  }
  
  const region = process.env.AWS_REGION || 'us-east-1';
  if (process.env.AWS_ENDPOINT) {
    return `${process.env.AWS_ENDPOINT}/${BUCKET_NAME}/${fileName}`;
  }
  return `https://${BUCKET_NAME}.s3.${region}.amazonaws.com/${fileName}`;
}

// Upload file to S3
export async function uploadFile(
  file: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  try {
    // Add timestamp to filename to avoid conflicts
    const timestamp = Date.now();
    const uniqueFileName = `${timestamp}_${fileName}`;
    
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: uniqueFileName,
      Body: file,
      ContentType: contentType,
    });
    
    await s3Client.send(command);
    console.log(`File uploaded successfully: ${uniqueFileName}`);
    
    // Return public URL
    return getS3Url(uniqueFileName);
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error('Failed to upload file');
  }
}

// Get public file URL
export function getFileUrl(fileName: string): string {
  return getS3Url(fileName);
}

// Get presigned URL (for private files)
export async function getPresignedUrl(
  fileName: string,
  expirySeconds: number = 3600
): Promise<string> {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileName,
    });
    
    const url = await getSignedUrl(s3Client, command, { expiresIn: expirySeconds });
    return url;
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    throw new Error('Failed to generate download URL');
  }
}

// Delete file from S3
export async function deleteFile(fileName: string): Promise<void> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileName,
    });
    
    await s3Client.send(command);
    console.log(`File deleted successfully: ${fileName}`);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw new Error('Failed to delete file');
  }
}

// List files in bucket
export async function listFiles(prefix: string = ''): Promise<any[]> {
  try {
    const files: any[] = [];
    let continuationToken: string | undefined;

    do {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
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
    console.error('Error listing files:', error);
    throw new Error('Failed to list files');
  }
}

// Get file stats
export async function getFileStats(fileName: string): Promise<any> {
  try {
    const command = new HeadObjectCommand({
      Bucket: BUCKET_NAME,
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
    console.error('Error getting file stats:', error);
    throw new Error('File not found');
  }
}

export default s3Client;
