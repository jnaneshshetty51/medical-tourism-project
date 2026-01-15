/**
 * OCR Route for Patient Documents
 * Extracts text from images using OCR service
 */

import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { performOCR, performOCRFromBuffer, getCurrentProvider, getAvailableProviders } from '../../services/ocr';

const router = Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

/**
 * POST /api/patient/documents/ocr
 * Extract text from image URL
 */
router.post(
  '/',
  authenticate,
  requireRole(ROLES.PATIENT),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { imageUrl } = req.body;

      if (!imageUrl) {
        return res.status(400).json({ error: 'Image URL is required' });
      }

      // Verify the image URL belongs to a document the patient has access to
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Check if document exists and belongs to patient's case
      const document = await prisma.document.findFirst({
        where: {
          url: imageUrl,
          case: {
            patientId: userId,
          },
        },
        select: {
          id: true,
          caseId: true,
        },
      });

      if (!document) {
        return res.status(403).json({ error: 'Document not found or access denied' });
      }

      // Perform OCR using configured provider
      const ocrResult = await performOCR(imageUrl, req.body.language || 'eng');

      return res.json({
        text: ocrResult.text,
        confidence: ocrResult.confidence,
        language: ocrResult.language || 'en',
        provider: getCurrentProvider(),
      });
    } catch (error: any) {
      console.error('OCR Error:', error);
      return res.status(500).json({
        error: 'Failed to extract text from image',
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/patient/documents/ocr/upload
 * Extract text from uploaded image file
 */
router.post(
  '/upload',
  authenticate,
  requireRole(ROLES.PATIENT),
  upload.single('image'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: 'Image file is required' });
      }

      // Verify it's an image
      if (!file.mimetype.startsWith('image/')) {
        return res.status(400).json({ error: 'File must be an image' });
      }

      // Perform OCR on the uploaded file
      const ocrResult = await performOCRFromBuffer(file.buffer, file.mimetype, req.body.language || 'eng');

      return res.json({
        text: ocrResult.text,
        confidence: ocrResult.confidence,
        language: ocrResult.language || 'en',
        provider: getCurrentProvider(),
      });
    } catch (error: any) {
      console.error('OCR Upload Error:', error);
      return res.status(500).json({
        error: 'Failed to extract text from image',
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/patient/documents/ocr/providers
 * Get available OCR providers and current provider
 */
router.get(
  '/providers',
  authenticate,
  requireRole(ROLES.PATIENT),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      return res.json({
        current: getCurrentProvider(),
        available: getAvailableProviders(),
      });
    } catch (error: any) {
      return res.status(500).json({
        error: 'Failed to get OCR providers',
        message: error.message,
      });
    }
  }
);

export default router;
