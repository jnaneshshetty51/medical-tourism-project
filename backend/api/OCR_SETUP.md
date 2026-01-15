# OCR Service Setup Guide

The medical tourism project supports multiple OCR (Optical Character Recognition) providers for extracting text from images. By default, Tesseract.js is used (no API keys required), with optional AWS Textract support.

## Available Providers

### 1. Tesseract.js (Default)
- **No API keys required** - Works out of the box
- Open-source OCR engine
- Supports multiple languages
- Good for general text recognition
- Slower than cloud services but free

### 2. AWS Textract (Optional)
- Requires AWS credentials
- Higher accuracy for structured documents
- Faster processing
- Better for forms and tables
- Requires AWS account and billing

## Configuration

### Environment Variables

Add these to your `.env` file in `backend/api/`:

```bash
# OCR Provider Selection (default: tesseract)
OCR_PROVIDER=tesseract  # Options: 'tesseract' or 'textract'

# AWS Textract Configuration (only needed if using textract)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
```

### Using Tesseract.js (Default)

No configuration needed! Tesseract.js works immediately after installation.

**Supported Languages:**
- English (eng) - Default
- Spanish (spa)
- French (fra)
- German (deu)
- Hindi (hin)
- And many more...

To use a different language, pass the language code in the request:
```json
{
  "imageUrl": "https://example.com/image.jpg",
  "language": "spa"  // Optional, defaults to "eng"
}
```

### Using AWS Textract

1. **Create AWS Account** (if you don't have one)
   - Go to https://aws.amazon.com/
   - Sign up for an account

2. **Create IAM User with Textract Access**
   - Go to AWS IAM Console
   - Create a new user
   - Attach policy: `AmazonTextractFullAccess`
   - Create access keys (Access Key ID and Secret Access Key)

3. **Set Environment Variables**
   ```bash
   OCR_PROVIDER=textract
   AWS_REGION=us-east-1  # Or your preferred region
   AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
   AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
   ```

4. **Restart the API Server**
   ```bash
   npm run dev
   ```

## API Endpoints

### Extract Text from Image URL
```
POST /api/patient/documents/ocr
Content-Type: application/json

{
  "imageUrl": "https://example.com/document.jpg",
  "language": "eng"  // Optional, defaults to "eng"
}
```

### Extract Text from Uploaded Image
```
POST /api/patient/documents/ocr/upload
Content-Type: multipart/form-data

image: <file>
language: "eng"  // Optional
```

### Get Available Providers
```
GET /api/patient/documents/ocr/providers
```

## Response Format

```json
{
  "text": "Extracted text from the image...",
  "confidence": 0.95,
  "language": "en",
  "provider": "tesseract"
}
```

## Performance Comparison

| Provider | Speed | Accuracy | Cost | Setup |
|----------|-------|----------|------|-------|
| Tesseract.js | Medium | Good | Free | Easy |
| AWS Textract | Fast | Excellent | Pay-per-use | Moderate |

## Troubleshooting

### Tesseract.js Issues

**Issue:** Slow processing
- **Solution:** This is normal for Tesseract.js. Consider using AWS Textract for faster processing.

**Issue:** Low accuracy
- **Solution:** 
  - Ensure images are high quality (min 300 DPI)
  - Use appropriate language code
  - Pre-process images (contrast, brightness)

### AWS Textract Issues

**Issue:** "AWS Textract is not configured"
- **Solution:** Check that `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are set correctly

**Issue:** "Access Denied" errors
- **Solution:** Ensure IAM user has `AmazonTextractFullAccess` policy attached

**Issue:** High costs
- **Solution:** Monitor AWS billing dashboard. Textract charges per page processed.

## Testing

Test OCR functionality:

```bash
# Test with Tesseract (default)
curl -X POST http://localhost:3001/api/patient/documents/ocr \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "https://example.com/test-image.jpg"}'

# Check available providers
curl -X GET http://localhost:3001/api/patient/documents/ocr/providers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Language Support

### Tesseract.js Languages
- English: `eng`
- Spanish: `spa`
- French: `fra`
- German: `deu`
- Hindi: `hin`
- Arabic: `ara`
- Chinese: `chi_sim`
- Japanese: `jpn`
- And 100+ more languages

See full list: https://tesseract-ocr.github.io/tessdoc/Data-Files.html

### AWS Textract Languages
- Auto-detects language
- Supports English, Spanish, French, German, Italian, Portuguese, and more

## Best Practices

1. **Image Quality**: Use high-resolution images (300+ DPI) for best results
2. **File Format**: PNG or JPEG work best
3. **Language Selection**: Always specify the correct language for better accuracy
4. **Error Handling**: Implement retry logic for network issues
5. **Cost Management**: Monitor AWS usage if using Textract
6. **Caching**: Consider caching OCR results for frequently accessed documents

## Migration Guide

### Switching from Tesseract to Textract

1. Set environment variables:
   ```bash
   OCR_PROVIDER=textract
   AWS_ACCESS_KEY_ID=...
   AWS_SECRET_ACCESS_KEY=...
   ```

2. Restart API server

3. No code changes needed - the service automatically uses Textract

### Switching back to Tesseract

1. Set environment variable:
   ```bash
   OCR_PROVIDER=tesseract
   ```

2. Restart API server
