# Database and Storage Setup Guide

This guide covers setting up and verifying the database and storage systems for the Medical Tourism project.

## Prerequisites

- Node.js and npm installed
- Docker (optional, for containerized setup)
- PostgreSQL client tools (if using PostgreSQL)
- AWS Account with S3 access
- AWS CLI (optional, for bucket management)

## Quick Setup

### 1. Automated Setup Script

Run the comprehensive setup and verification script:

```bash
npx tsx scripts/setup-database-storage.ts
```

This script will:
- ✅ Verify database connection
- ✅ Run database migrations
- ✅ Verify AWS S3 storage connection
- ✅ Check required buckets exist
- ✅ Test upload/download functionality
- ✅ Generate a status report

### 2. Verify Storage Buckets Only

If you only need to verify storage buckets:

```bash
npx tsx scripts/init-storage-buckets.ts
```

## Manual Setup

### Database Setup

#### SQLite (Development)

1. Set `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL="file:./prisma/dev.db"
   ```

2. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

3. Generate Prisma client:
   ```bash
   npx prisma generate
   ```

#### PostgreSQL (Production)

1. Set `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/medical_tourism?schema=public"
   ```

2. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```

3. Generate Prisma client:
   ```bash
   npx prisma generate
   ```

#### Using Docker Compose

1. Start PostgreSQL:
   ```bash
   docker-compose up -d postgres
   ```

2. Wait for PostgreSQL to be ready, then run migrations:
   ```bash
   npx prisma migrate deploy
   ```

### Storage Setup (AWS S3)

#### Prerequisites

1. **AWS Account**: Create an AWS account if you don't have one
2. **IAM User**: Create an IAM user with S3 permissions:
   - `s3:PutObject`
   - `s3:GetObject`
   - `s3:DeleteObject`
   - `s3:ListBucket`
   - `s3:HeadBucket`
3. **Access Keys**: Generate access keys for the IAM user

#### Create S3 Buckets

Create the required buckets using AWS Console or CLI:

**Using AWS Console:**
1. Go to S3 in AWS Console
2. Click "Create bucket"
3. Create three buckets:
   - `medical-tourism-documents` (private)
   - `medical-tourism-images` (public-read)
   - `medical-tourism-avatars` (public-read)

**Using AWS CLI:**
```bash
# Set your AWS credentials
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

#### Configure Environment Variables

Set the following in your `.env` file:

```env
# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars

# Optional: CloudFront URL for CDN (recommended for production)
AWS_CLOUDFRONT_URL=https://your-cloudfront-domain.cloudfront.net
```

#### Optional: CloudFront Setup (Recommended for Production)

1. Create a CloudFront distribution for each bucket
2. Set the CloudFront URL in `AWS_CLOUDFRONT_URL`
3. This provides:
   - Faster content delivery
   - Lower bandwidth costs
   - Better security

## Required Buckets

The system requires three S3 buckets:

1. **documents** - Patient documents, medical records (private)
2. **images** - Treatment images, hospital photos (public read)
3. **avatars** - User profile pictures (public read)

## Environment Variables

### Database

```env
# SQLite (Development)
DATABASE_URL="file:./prisma/dev.db"

# PostgreSQL (Production)
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
```

### Storage

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars
AWS_CLOUDFRONT_URL=https://your-cloudfront-domain.cloudfront.net
```

## Verification

### Test Database Connection

```bash
bash scripts/test-connections.sh
```

Or use the comprehensive script:

```bash
npx tsx scripts/setup-database-storage.ts
```

### Test Storage Connection

```bash
# Using AWS CLI
aws s3 ls

# Or use the verification script
npx tsx scripts/init-storage-buckets.ts
```

### Check Status Report

After running the setup script, check:

```bash
cat database-storage-status.json
```

## Troubleshooting

### Database Connection Issues

1. **SQLite**: Check file permissions and path
2. **PostgreSQL**: 
   - Verify PostgreSQL is running: `pg_isready`
   - Check connection string format
   - Verify user permissions

### Storage Connection Issues

1. **AWS S3 not accessible**:
   - Verify AWS credentials are correct
   - Check IAM user has S3 permissions
   - Verify region is correct
   - Check network connectivity

2. **Bucket access fails**:
   - Verify bucket names match environment variables
   - Check bucket exists in AWS Console
   - Verify IAM permissions include bucket access
   - Check bucket policies

3. **Upload/Download fails**:
   - Verify bucket exists
   - Check IAM permissions
   - Verify network connectivity
   - Check AWS service status

## Production Checklist

- [ ] Database migrations applied
- [ ] Prisma client generated
- [ ] All required S3 buckets created
- [ ] Bucket policies configured correctly
- [ ] Environment variables set
- [ ] AWS credentials configured securely
- [ ] Connection tests passing
- [ ] CloudFront distribution set up (optional but recommended)
- [ ] Backup strategy configured
- [ ] Monitoring set up
- [ ] IAM user has minimal required permissions

## Security Best Practices

1. **IAM Permissions**: Use least privilege principle
   - Only grant necessary S3 permissions
   - Use separate IAM users for different environments
   - Rotate access keys regularly

2. **Bucket Policies**:
   - Keep documents bucket private
   - Only make images/avatars publicly readable
   - Use presigned URLs for temporary access

3. **CloudFront**:
   - Use CloudFront for public content
   - Enable HTTPS only
   - Configure proper CORS headers

4. **Credentials**:
   - Never commit credentials to version control
   - Use AWS Secrets Manager or environment variables
   - Rotate credentials regularly

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [AWS IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [CloudFront Documentation](https://docs.aws.amazon.com/cloudfront/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
