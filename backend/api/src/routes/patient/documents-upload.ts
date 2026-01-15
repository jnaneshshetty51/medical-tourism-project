import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    generateFileName,
    uploadFile,
    validateFileSize,
    validateFileType,
    logCaseHistory,
} from '@medical-tourism-project/shared-utilities';

const router = Router();

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
    },
});

// POST /api/patient/documents/upload
router.post(
    '/upload',
    authenticate,
    requireRole(ROLES.PATIENT),
    upload.single('file'),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId, category } = req.body;
            const file = req.file;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId || !file) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Verify case ownership
            const caseRecord = await prisma.case.findFirst({
                where: { id: caseId, patientId: userId },
                select: { id: true, patientId: true },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            // Validate file size
            if (!validateFileSize(file.buffer.length, MAX_FILE_SIZE)) {
                return res.status(400).json({
                    error: 'File is too large. Max 10MB allowed.',
                });
            }

            // Validate file type
            if (!validateFileType(file.mimetype, ALLOWED_TYPES)) {
                return res.status(400).json({
                    error: 'Invalid file type. Only PDF, JPG, PNG allowed.',
                });
            }

            // Upload to storage
            const storedFileName = generateFileName(file.originalname);
            const uploaded = await uploadFile('documents', storedFileName, file.buffer, file.mimetype);

            // Handle versioning for critical documents
            const versioningCategories = ['TREATMENT_PLAN', 'MEDICAL_REPORT', 'PASSPORT', 'VISA'];
            const docCategory = category || 'GENERAL';

            const existingDocs = await prisma.document.findMany({
                where: {
                    caseId,
                    isLatest: true,
                    OR: [
                        { name: file.originalname },
                        {
                            AND: [
                                { category: docCategory },
                                { category: { in: versioningCategories } },
                            ],
                        },
                    ],
                },
                orderBy: { version: 'desc' },
            });

            // Mark old versions as not latest
            if (existingDocs.length > 0) {
                await prisma.document.updateMany({
                    where: {
                        caseId,
                        OR: [
                            { name: file.originalname },
                            {
                                AND: [
                                    { category: docCategory },
                                    { category: { in: versioningCategories } },
                                ],
                            },
                        ],
                    },
                    data: { isLatest: false },
                });
            }

            const version = existingDocs.length > 0 ? existingDocs[0].version + 1 : 1;

            // Create document record
            const document = await prisma.document.create({
                data: {
                    caseId,
                    name: file.originalname,
                    url: uploaded.url,
                    type: file.mimetype,
                    size: file.buffer.length,
                    category: docCategory,
                    version,
                    isLatest: true,
                    uploadedBy: req.user?.email || userId,
                },
            });

            // Log case history
            await logCaseHistory(
                caseId,
                'DOCUMENT_UPLOADED',
                `Patient uploaded document ${file.originalname}`,
                req.user?.email || userId
            );

            return res.status(201).json({ document });
        } catch (error) {
            console.error('Patient document upload failed:', error);
            return res.status(500).json({ error: 'Upload failed' });
        }
    }
);

export default router;
