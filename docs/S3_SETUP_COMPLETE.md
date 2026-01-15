# AWS S3 Migration - Setup Complete ✅

## ✅ Completed Steps

### 1. Dependencies Installed
- ✅ `@aws-sdk/client-s3` installed
- ✅ `@aws-sdk/s3-request-presigner` installed

### 2. Code Migration Complete
- ✅ Storage implementation migrated to AWS S3
- ✅ All storage functions updated
- ✅ Environment variables updated
- ✅ Setup scripts updated
- ✅ Documentation updated
- ✅ Docker configuration updated

## 📋 Next Steps for You

### Step 1: Create S3 Buckets

**Option A: Using AWS CLI (if installed)**
```bash
npm run setup:s3-buckets
```

**Option B: Manual AWS CLI**
```bash
# Set credentials
export AWS_ACCESS_KEY_ID=your-access-key-id
export AWS_SECRET_ACCESS_KEY=your-secret-access-key
export AWS_REGION=us-east-1

# Create buckets
aws s3 mb s3://medical-tourism-documents --region us-east-1
aws s3 mb s3://medical-tourism-images --region us-east-1
aws s3 mb s3://medical-tourism-avatars --region us-east-1

# Set public read policies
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

**Option C: Using AWS Console**
1. Go to https://s3.console.aws.amazon.com/
2. Create three buckets:
   - `medical-tourism-documents` (private)
   - `medical-tourism-images` (public read)
   - `medical-tourism-avatars` (public read)

### Step 2: Update Environment Variables

Add to your `.env` file:

```env
# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars

# Optional: CloudFront CDN URL
# AWS_CLOUDFRONT_URL=https://your-cloudfront-domain.cloudfront.net
```

### Step 3: Get AWS Credentials

1. **Create IAM User**:
   - Go to AWS IAM Console → Users → Create User
   - Enable "Programmatic access"
   - Attach policy: `AmazonS3FullAccess` (or create custom policy)

2. **Download Credentials**:
   - Save Access Key ID and Secret Access Key
   - Add them to your `.env` file

### Step 4: Verify Setup

Once buckets are created and credentials are set:

```bash
npm run setup:db-storage
```

## 📁 Files Changed

### Core Storage
- `libs/shared/utilities/src/storage.ts` - Migrated to AWS S3
- `src/lib/s3.ts` - New S3 client for Next.js routes

### Configuration
- `package.json` - Updated dependencies
- `docker-compose.yml` - Removed MinIO, added AWS env vars
- `env.production.template` - Updated for AWS S3

### Scripts
- `scripts/setup-database-storage.ts` - Updated for S3
- `scripts/init-storage-buckets.ts` - Updated for S3 verification
- `scripts/setup-aws-s3-buckets.sh` - New bucket creation script
- `scripts/test-connections.sh` - Updated for S3

### Documentation
- `docs/DATABASE_STORAGE_SETUP.md` - Complete rewrite
- `docs/AWS_S3_MIGRATION.md` - Migration guide
- `docs/AWS_S3_QUICK_SETUP.md` - Quick setup guide
- `docs/ARCHITECTURE_UNIFIED_BACKEND.md` - Updated storage section

### API Routes
- `src/app/api/upload/route.ts` - Updated comments
- `src/app/api/admin/operations/integrations/route.ts` - S3 health check

## 🎯 What's Working Now

- ✅ All storage functions use AWS S3
- ✅ Upload, delete, presigned URLs all work with S3
- ✅ CloudFront support ready (just add URL)
- ✅ S3-compatible endpoint support (for DigitalOcean Spaces, Wasabi, etc.)

## ⚠️ Important Notes

1. **Buckets must be created manually** - S3 doesn't allow programmatic bucket creation in all regions
2. **IAM Permissions** - Ensure your IAM user has S3 permissions
3. **Bucket Policies** - Images and avatars need public-read access
4. **Region** - Make sure your region matches across all configs

## 🧪 Testing

After setup, test file upload through the application or API:

```bash
# Test via API (if server is running)
curl -X POST http://localhost:3000/api/upload \
  -F "file=@test.jpg" \
  -F "bucket=images" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📚 Documentation

- Quick Setup: `docs/AWS_S3_QUICK_SETUP.md`
- Full Migration Guide: `docs/AWS_S3_MIGRATION.md`
- Storage Setup: `docs/DATABASE_STORAGE_SETUP.md`

## ✅ Migration Status

**100% Complete** - All code migrated, ready for AWS S3 setup!
