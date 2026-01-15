#!/bin/bash

# AWS S3 Bucket Setup Script
# This script creates the required S3 buckets for the Medical Tourism project
# Run with: bash scripts/setup-aws-s3-buckets.sh

set -e

echo "🪣 AWS S3 Bucket Setup Script"
echo "=" | head -c 50 && echo ""

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed."
    echo "   Install it from: https://aws.amazon.com/cli/"
    echo "   Or use: brew install awscli (macOS)"
    exit 1
fi

# Check if AWS credentials are configured
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured."
    echo "   Run: aws configure"
    echo "   Or set environment variables:"
    echo "     export AWS_ACCESS_KEY_ID=your-key"
    echo "     export AWS_SECRET_ACCESS_KEY=your-secret"
    echo "     export AWS_DEFAULT_REGION=us-east-1"
    exit 1
fi

# Get AWS account info
echo "📋 AWS Account Information:"
aws sts get-caller-identity --output table
echo ""

# Get region (from env or default)
REGION=${AWS_REGION:-${AWS_DEFAULT_REGION:-us-east-1}}
echo "🌍 Using region: $REGION"
echo ""

# Bucket names
BUCKETS=(
    "medical-tourism-documents"
    "medical-tourism-images"
    "medical-tourism-avatars"
)

# Create buckets
echo "📦 Creating S3 buckets..."
for bucket in "${BUCKETS[@]}"; do
    echo ""
    echo "Creating bucket: $bucket"
    
    # Check if bucket already exists
    if aws s3 ls "s3://$bucket" 2>&1 | grep -q 'NoSuchBucket'; then
        # Create bucket
        if aws s3 mb "s3://$bucket" --region "$REGION" 2>&1; then
            echo "✅ Bucket '$bucket' created successfully"
        else
            echo "⚠️  Bucket '$bucket' may already exist or creation failed"
        fi
    else
        echo "ℹ️  Bucket '$bucket' already exists"
    fi
    
    # Set bucket versioning (optional but recommended)
    echo "   Enabling versioning..."
    aws s3api put-bucket-versioning \
        --bucket "$bucket" \
        --versioning-configuration Status=Enabled 2>/dev/null || echo "   ⚠️  Versioning configuration skipped"
done

echo ""
echo "🔒 Configuring bucket policies..."

# Set public read policy for images bucket
echo "Setting public-read policy for medical-tourism-images..."
aws s3api put-bucket-policy --bucket medical-tourism-images --policy '{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::medical-tourism-images/*"
    }
  ]
}' 2>/dev/null && echo "✅ Public-read policy set for images" || echo "⚠️  Policy update skipped"

# Set public read policy for avatars bucket
echo "Setting public-read policy for medical-tourism-avatars..."
aws s3api put-bucket-policy --bucket medical-tourism-avatars --policy '{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::medical-tourism-avatars/*"
    }
  ]
}' 2>/dev/null && echo "✅ Public-read policy set for avatars" || echo "⚠️  Policy update skipped"

# Documents bucket remains private (no policy needed)

echo ""
echo "📋 Verifying buckets..."
aws s3 ls | grep medical-tourism || echo "No buckets found"

echo ""
echo "✅ S3 bucket setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Update your .env file with AWS credentials:"
echo "   AWS_REGION=$REGION"
echo "   AWS_ACCESS_KEY_ID=your-access-key-id"
echo "   AWS_SECRET_ACCESS_KEY=your-secret-access-key"
echo "   AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents"
echo "   AWS_S3_BUCKET_IMAGES=medical-tourism-images"
echo "   AWS_S3_BUCKET_AVATARS=medical-tourism-avatars"
echo ""
echo "2. Verify setup:"
echo "   npm run setup:db-storage"
echo ""
