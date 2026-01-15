# AWS S3 Migration Summary

This document summarizes the migration from MinIO to AWS S3 for file storage.

## Migration Completed ✅

All storage functionality has been migrated from MinIO to AWS S3.

## Changes Made

### 1. Core Storage Implementation

**File**: `libs/shared/utilities/src/storage.ts`
- ✅ Replaced MinIO client with AWS S3 SDK (`@aws-sdk/client-s3`)
- ✅ Updated all storage functions:
  - `uploadFile()` - Now uses S3 PutObjectCommand
  - `deleteFile()` - Now uses S3 DeleteObjectCommand
  - `getPresignedUrl()` - Now uses S3 presigned URLs
  - `listFiles()` - Now uses S3 ListObjectsV2Command
  - `getFileMetadata()` - Now uses S3 HeadObjectCommand
- ✅ Added CloudFront support for CDN URLs
- ✅ Added support for custom S3-compatible endpoints

### 2. Environment Variables

**Updated Files**:
- `env.production.template`
- `docker-compose.yml`
- `src/lib/env.ts`

**Old Variables** (Removed):
```env
MINIO_ENDPOINT
MINIO_PORT
MINIO_USE_SSL
MINIO_ACCESS_KEY
MINIO_SECRET_KEY
MINIO_BUCKET_DOCUMENTS
MINIO_BUCKET_IMAGES
MINIO_BUCKET_AVATARS
```

**New Variables** (Required):
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars
AWS_CLOUDFRONT_URL=https://your-cloudfront-domain.cloudfront.net  # Optional
```

### 3. Dependencies

**Removed**:
- `minio` package

**Added**:
- `@aws-sdk/client-s3` - AWS S3 client
- `@aws-sdk/s3-request-presigner` - Presigned URL generation

### 4. Setup Scripts

**Updated Files**:
- `scripts/setup-database-storage.ts` - Now checks AWS S3 instead of MinIO
- `scripts/init-storage-buckets.ts` - Now verifies S3 buckets (buckets must be created via AWS Console/CLI)
- `scripts/test-connections.sh` - Now tests AWS S3 using AWS CLI

### 5. Docker Configuration

**File**: `docker-compose.yml`
- ✅ Removed MinIO service
- ✅ Removed MinIO initialization service
- ✅ Removed MinIO volumes
- ✅ Updated environment variables to use AWS S3

### 6. Documentation

**Updated Files**:
- `docs/DATABASE_STORAGE_SETUP.md` - Complete rewrite for AWS S3
- `docs/ARCHITECTURE_UNIFIED_BACKEND.md` - Updated storage section

### 7. API Routes

**Updated Files**:
- `src/app/api/upload/route.ts` - Updated comments
- `src/app/api/admin/operations/integrations/route.ts` - Changed from MinIO to S3 health check

### 8. Components

**Updated Files**:
- `src/components/operations/IntegrationStatus.tsx` - Updated icon mapping

## Required S3 Buckets

Create these buckets in your AWS account:

1. **medical-tourism-documents** (private)
   - For patient documents and medical records
   - Should remain private

2. **medical-tourism-images** (public-read)
   - For treatment images and hospital photos
   - Public read access for web display

3. **medical-tourism-avatars** (public-read)
   - For user profile pictures
   - Public read access for web display

## Bucket Creation Commands

```bash
# Set AWS credentials
export AWS_ACCESS_KEY_ID=your-access-key
export AWS_SECRET_ACCESS_KEY=your-secret-key
export AWS_REGION=us-east-1

# Create buckets
aws s3 mb s3://medical-tourism-documents --region us-east-1
aws s3 mb s3://medical-tourism-images --region us-east-1
aws s3 mb s3://medical-tourism-avatars --region us-east-1

# Set public read policy for images and avatars
aws s3api put-bucket-policy --bucket medical-tourism-images --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::medical-tourism-images/*"
  }]
}'

aws s3api put-bucket-policy --bucket medical-tourism-avatars --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::medical-tourism-avatars/*"
  }]
}'
```

## IAM Permissions Required

The IAM user needs the following S3 permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket",
        "s3:HeadBucket",
        "s3:HeadObject"
      ],
      "Resource": [
        "arn:aws:s3:::medical-tourism-documents/*",
        "arn:aws:s3:::medical-tourism-images/*",
        "arn:aws:s3:::medical-tourism-avatars/*",
        "arn:aws:s3:::medical-tourism-documents",
        "arn:aws:s3:::medical-tourism-images",
        "arn:aws:s3:::medical-tourism-avatars"
      ]
    }
  ]
}
```

## Migration Steps

1. **Install AWS SDK dependencies**:
   ```bash
   npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
   ```

2. **Create S3 buckets** (see commands above)

3. **Update environment variables**:
   - Remove all `MINIO_*` variables
   - Add all `AWS_*` variables

4. **Verify setup**:
   ```bash
   npm run setup:db-storage
   ```

5. **Test storage operations**:
   - Upload a test file
   - Verify it appears in S3
   - Test download/presigned URLs

## Benefits of AWS S3

- ✅ Fully managed service (no server maintenance)
- ✅ High availability and durability (99.999999999% durability)
- ✅ Scalable to any amount of data
- ✅ Integrated with CloudFront for CDN
- ✅ Better security with IAM policies
- ✅ Cost-effective pay-as-you-go pricing
- ✅ Built-in versioning and lifecycle policies
- ✅ Compatible with AWS ecosystem

## Files to Remove (Optional Cleanup)

These files are no longer needed but can be kept for reference:
- `src/lib/minio.ts` (replaced by `src/lib/s3.ts`)
- `libs/shared/utilities/src/minio.ts` (functionality moved to storage.ts)
- `scripts/setup-minio.sh` (no longer needed)

## Next Steps

1. ✅ Create S3 buckets in AWS Console
2. ✅ Configure bucket policies
3. ✅ Set up IAM user with S3 permissions
4. ✅ Update environment variables
5. ✅ Test file uploads/downloads
6. ✅ (Optional) Set up CloudFront distribution
7. ✅ Update production environment variables

## Support

For issues or questions:
- Check AWS S3 documentation: https://docs.aws.amazon.com/s3/
- Verify IAM permissions
- Check bucket policies
- Review CloudWatch logs for errors
