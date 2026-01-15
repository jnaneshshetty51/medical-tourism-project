# AWS S3 Quick Setup Guide

## ✅ Step 1: Dependencies Installed

The AWS SDK packages have been installed:
- `@aws-sdk/client-s3`
- `@aws-sdk/s3-request-presigner`

## 📦 Step 2: Create S3 Buckets

### Option A: Using the Setup Script (Recommended)

If you have AWS CLI configured:

```bash
npm run setup:s3-buckets
```

### Option B: Using AWS CLI Manually

```bash
# Set your AWS credentials
export AWS_ACCESS_KEY_ID=your-access-key-id
export AWS_SECRET_ACCESS_KEY=your-secret-access-key
export AWS_REGION=us-east-1

# Create buckets
aws s3 mb s3://medical-tourism-documents --region us-east-1
aws s3 mb s3://medical-tourism-images --region us-east-1
aws s3 mb s3://medical-tourism-avatars --region us-east-1

# Set public read policy for images
aws s3api put-bucket-policy --bucket medical-tourism-images --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::medical-tourism-images/*"
  }]
}'

# Set public read policy for avatars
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

### Option C: Using AWS Console

1. Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. Click "Create bucket"
3. Create three buckets:
   - `medical-tourism-documents` (keep private)
   - `medical-tourism-images` (set public read access)
   - `medical-tourism-avatars` (set public read access)

## 🔐 Step 3: Update Environment Variables

Add these to your `.env` file:

```env
# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars

# Optional: CloudFront CDN URL (recommended for production)
# AWS_CLOUDFRONT_URL=https://your-cloudfront-domain.cloudfront.net
```

### Getting AWS Credentials

1. **Create IAM User**:
   - Go to AWS IAM Console
   - Create a new user with programmatic access
   - Attach policy: `AmazonS3FullAccess` (or create custom policy with only needed permissions)

2. **Get Access Keys**:
   - After creating user, download the access key ID and secret access key
   - Save them securely (you won't be able to see the secret key again)

3. **IAM Policy** (if creating custom policy):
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

## ✅ Step 4: Verify Setup

Run the verification script:

```bash
npm run setup:db-storage
```

This will:
- ✅ Check database connection
- ✅ Run migrations
- ✅ Verify AWS S3 connection
- ✅ Check bucket existence
- ✅ Test upload/download operations
- ✅ Generate status report

## 🧪 Quick Test

After setup, you can test file upload:

```bash
# The setup script already tests this, but you can test manually
# by uploading a file through the application
```

## 📋 Checklist

- [ ] AWS SDK dependencies installed ✅
- [ ] S3 buckets created
- [ ] Bucket policies configured
- [ ] Environment variables set
- [ ] Setup verification passed
- [ ] Test file upload successful

## 🆘 Troubleshooting

### "Access Denied" Error
- Check IAM user has S3 permissions
- Verify bucket names match environment variables
- Check bucket policies are correct

### "Bucket Not Found" Error
- Verify bucket names are correct
- Check bucket exists in AWS Console
- Verify region matches

### Connection Timeout
- Check AWS credentials are correct
- Verify network connectivity
- Check AWS service status

## 📚 Additional Resources

- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [S3 Bucket Policies](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-policies.html)
