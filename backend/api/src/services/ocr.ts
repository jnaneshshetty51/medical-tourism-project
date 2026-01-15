/**
 * OCR Service
 * Supports multiple OCR providers: Tesseract.js (default) and AWS Textract (optional)
 */

// Dynamic import for Tesseract to handle module compatibility
const Tesseract = require('tesseract.js');
import { TextractClient, DetectDocumentTextCommand } from '@aws-sdk/client-textract';
import axios from 'axios';

// OCR Provider Configuration
const OCR_PROVIDER = (process.env.OCR_PROVIDER || 'tesseract').toLowerCase();
const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;

// Initialize AWS Textract client if credentials are available
let textractClient: TextractClient | null = null;
if (OCR_PROVIDER === 'textract' && AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY) {
  textractClient = new TextractClient({
    region: AWS_REGION,
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
  });
}

export interface OCRResult {
  text: string;
  confidence: number;
  language?: string;
}

/**
 * Perform OCR on image URL using configured provider
 */
export async function performOCR(imageUrl: string, language: string = 'eng'): Promise<OCRResult> {
  switch (OCR_PROVIDER) {
    case 'textract':
      return await performOCRWithTextract(imageUrl);
    case 'tesseract':
    default:
      return await performOCRWithTesseract(imageUrl, language);
  }
}

/**
 * Perform OCR on image buffer using configured provider
 */
export async function performOCRFromBuffer(
  buffer: Buffer,
  mimeType: string,
  language: string = 'eng'
): Promise<OCRResult> {
  switch (OCR_PROVIDER) {
    case 'textract':
      return await performOCRWithTextractFromBuffer(buffer, mimeType);
    case 'tesseract':
    default:
      return await performOCRWithTesseractFromBuffer(buffer, mimeType, language);
  }
}

/**
 * Perform OCR using Tesseract.js (default, no API keys required)
 */
async function performOCRWithTesseract(imageUrl: string, language: string = 'eng'): Promise<OCRResult> {
  try {
    console.log(`[OCR] Using Tesseract.js to process image: ${imageUrl.substring(0, 50)}...`);
    
    const { data } = await Tesseract.recognize(imageUrl, language, {
      logger: (m: any) => {
        // Log progress for long-running operations
        if (m.status === 'recognizing text') {
          console.log(`[OCR] Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = data.text.trim();
    const confidence = data.confidence || 0;

    console.log(`[OCR] Tesseract completed. Extracted ${text.length} characters with ${confidence.toFixed(2)}% confidence`);

    return {
      text,
      confidence: confidence / 100, // Convert to 0-1 scale
      language,
    };
  } catch (error: any) {
    console.error('[OCR] Tesseract error:', error);
    throw new Error(`Tesseract OCR failed: ${error.message}`);
  }
}

/**
 * Perform OCR using Tesseract.js from buffer
 */
async function performOCRWithTesseractFromBuffer(
  buffer: Buffer,
  mimeType: string,
  language: string = 'eng'
): Promise<OCRResult> {
  try {
    console.log(`[OCR] Using Tesseract.js to process buffer (${mimeType})`);
    
    // Convert buffer to base64 data URL for Tesseract
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const { data } = await Tesseract.recognize(dataUrl, language, {
      logger: (m: any) => {
        if (m.status === 'recognizing text') {
          console.log(`[OCR] Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = data.text.trim();
    const confidence = data.confidence || 0;

    console.log(`[OCR] Tesseract completed. Extracted ${text.length} characters with ${confidence.toFixed(2)}% confidence`);

    return {
      text,
      confidence: confidence / 100,
      language,
    };
  } catch (error: any) {
    console.error('[OCR] Tesseract buffer error:', error);
    throw new Error(`Tesseract OCR failed: ${error.message}`);
  }
}

/**
 * Perform OCR using AWS Textract (requires AWS credentials)
 */
async function performOCRWithTextract(imageUrl: string): Promise<OCRResult> {
  if (!textractClient) {
    throw new Error('AWS Textract is not configured. Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.');
  }

  try {
    console.log(`[OCR] Using AWS Textract to process image: ${imageUrl.substring(0, 50)}...`);

    // Download image from URL
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const imageBytes = Buffer.from(response.data);

    const command = new DetectDocumentTextCommand({
      Document: {
        Bytes: imageBytes,
      },
    });

    const result = await textractClient.send(command);

    // Extract text from Textract blocks
    const textBlocks = result.Blocks?.filter(
      (block) => block.BlockType === 'LINE' && block.Text
    ) || [];

    const text = textBlocks.map((block) => block.Text).join('\n');
    const confidence = textBlocks.length > 0
      ? textBlocks.reduce((sum, block) => sum + (block.Confidence || 0), 0) / textBlocks.length
      : 0;

    console.log(`[OCR] Textract completed. Extracted ${text.length} characters with ${confidence.toFixed(2)}% confidence`);

    return {
      text,
      confidence: confidence / 100,
      language: 'en', // Textract auto-detects language
    };
  } catch (error: any) {
    console.error('[OCR] Textract error:', error);
    throw new Error(`AWS Textract OCR failed: ${error.message}`);
  }
}

/**
 * Perform OCR using AWS Textract from buffer
 */
async function performOCRWithTextractFromBuffer(
  buffer: Buffer,
  mimeType: string
): Promise<OCRResult> {
  if (!textractClient) {
    throw new Error('AWS Textract is not configured. Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.');
  }

  try {
    console.log(`[OCR] Using AWS Textract to process buffer (${mimeType})`);

    const command = new DetectDocumentTextCommand({
      Document: {
        Bytes: buffer,
      },
    });

    const result = await textractClient.send(command);

    // Extract text from Textract blocks
    const textBlocks = result.Blocks?.filter(
      (block) => block.BlockType === 'LINE' && block.Text
    ) || [];

    const text = textBlocks.map((block) => block.Text).join('\n');
    const confidence = textBlocks.length > 0
      ? textBlocks.reduce((sum, block) => sum + (block.Confidence || 0), 0) / textBlocks.length
      : 0;

    console.log(`[OCR] Textract completed. Extracted ${text.length} characters with ${confidence.toFixed(2)}% confidence`);

    return {
      text,
      confidence: confidence / 100,
      language: 'en',
    };
  } catch (error: any) {
    console.error('[OCR] Textract buffer error:', error);
    throw new Error(`AWS Textract OCR failed: ${error.message}`);
  }
}

/**
 * Get available OCR providers
 */
export function getAvailableProviders(): string[] {
  const providers = ['tesseract']; // Always available

  if (AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY) {
    providers.push('textract');
  }

  return providers;
}

/**
 * Get current OCR provider
 */
export function getCurrentProvider(): string {
  return OCR_PROVIDER;
}
