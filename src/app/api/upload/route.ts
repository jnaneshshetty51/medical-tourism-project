import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { uploadFile, generateFileName, validateFileType, validateFileSize } from '@medical-tourism-project/shared-utilities';
import { BucketType } from '@/types/storage';

// File size limits (in bytes)
const MAX_FILE_SIZE = {
    documents: 10 * 1024 * 1024, // 10MB for documents
    images: 5 * 1024 * 1024,     // 5MB for images
    avatars: 2 * 1024 * 1024,    // 2MB for avatars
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
    images: [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
    ],
    avatars: [
        'image/jpeg',
        'image/png',
        'image/webp',
    ],
};

export async function POST(request: NextRequest) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Parse form data
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const bucketType = (formData.get('bucket') as BucketType) || 'documents';

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Validate file size
        const maxSize = MAX_FILE_SIZE[bucketType];
        if (!validateFileSize(file.size, maxSize)) {
            return NextResponse.json(
                { error: `File size exceeds maximum of ${maxSize / 1024 / 1024}MB` },
                { status: 400 }
            );
        }

        // Validate file type
        const allowedTypes = ALLOWED_TYPES[bucketType];
        if (!validateFileType(file.type, allowedTypes)) {
            return NextResponse.json(
                { 
                    error: `File type "${file.type}" is not allowed. Allowed types: ${allowedTypes.join(', ')}` 
                },
                { status: 400 }
            );
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Generate unique filename
        const fileName = generateFileName(file.name);

        // Upload to AWS S3
        const { url } = await uploadFile(
            bucketType,
            fileName,
            buffer,
            file.type,
            {
                'uploaded-by': session.user.id,
                'original-name': file.name,
            }
        );

        return NextResponse.json({
            success: true,
            url,
            fileName,
            fileSize: file.size,
            mimeType: file.type,
        });
    } catch (error) {
        console.error('Error uploading file:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        return NextResponse.json(
            { 
                error: `Failed to upload file: ${errorMessage}`,
                details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
            },
            { status: 500 }
        );
    }
}

// DELETE endpoint for removing files
export async function DELETE(request: NextRequest) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const fileName = searchParams.get('fileName');
        const bucket = (searchParams.get('bucket') as BucketType) || 'documents';

        if (!fileName) {
            return NextResponse.json({ error: 'File name required' }, { status: 400 });
        }

        // Import deleteFile dynamically to avoid circular dependency
        const { deleteFile } = await import('@medical-tourism-project/shared-utilities');
        await deleteFile({ bucket, fileName });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting file:', error);
        return NextResponse.json(
            { error: 'Failed to delete file' },
            { status: 500 }
        );
    }
}
