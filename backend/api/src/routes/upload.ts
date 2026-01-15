import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { uploadFile, generateFileName, validateFileType, validateFileSize, deleteFile } from '@medical-tourism-project/shared-utilities';
import type { BucketType } from '@medical-tourism-project/shared-api-contracts';

const router = Router();

// File size limits (in bytes)
const MAX_FILE_SIZE = {
    documents: 10 * 1024 * 1024, // 10MB for documents
    images: 5 * 1024 * 1024, // 5MB for images
    avatars: 2 * 1024 * 1024, // 2MB for avatars
};

// Allowed MIME types
const ALLOWED_TYPES = {
    documents: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/*',
    ],
    images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    avatars: ['image/jpeg', 'image/png', 'image/webp'],
};

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: Math.max(...Object.values(MAX_FILE_SIZE)),
    },
});

// POST /api/upload
router.post(
    '/',
    authenticate,
    upload.single('file'),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const file = req.file;
            const bucketType = (req.body.bucket as BucketType) || 'documents';

            if (!file) {
                return res.status(400).json({ error: 'No file provided' });
            }

            // Validate file size
            const maxSize = MAX_FILE_SIZE[bucketType];
            if (!validateFileSize(file.size, maxSize)) {
                return res.status(400).json({
                    error: `File size exceeds maximum of ${maxSize / 1024 / 1024}MB`,
                });
            }

            // Validate file type
            const allowedTypes = ALLOWED_TYPES[bucketType];
            if (!validateFileType(file.mimetype, allowedTypes)) {
                return res.status(400).json({
                    error: `File type "${file.mimetype}" is not allowed. Allowed types: ${allowedTypes.join(', ')}`,
                });
            }

            // Generate unique filename
            const fileName = generateFileName(file.originalname);

            // Upload to storage
            const { url } = await uploadFile(
                bucketType,
                fileName,
                file.buffer,
                file.mimetype,
                {
                    'uploaded-by': userId,
                    'original-name': file.originalname,
                }
            );

            return res.json({
                success: true,
                url,
                fileName,
                fileSize: file.size,
                mimeType: file.mimetype,
            });
        } catch (error) {
            console.error('Error uploading file:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            return res.status(500).json({
                error: `Failed to upload file: ${errorMessage}`,
                details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
            });
        }
    }
);

// DELETE /api/upload
router.delete('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const fileName = req.query.fileName as string;
        const bucket = (req.query.bucket as BucketType) || 'documents';

        if (!fileName) {
            return res.status(400).json({ error: 'File name required' });
        }

        await deleteFile({ bucket, fileName });

        return res.json({ success: true });
    } catch (error) {
        console.error('Error deleting file:', error);
        return res.status(500).json({ error: 'Failed to delete file' });
    }
});

export default router;
