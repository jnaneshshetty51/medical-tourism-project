import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { message: 'Please log in to upload documents' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const uploadedDocs = [];
    
    // Get caseId from form data (required for Document model)
    const caseId = formData.get('caseId') as string;
    if (!caseId) {
      return NextResponse.json(
        { message: 'caseId is required' },
        { status: 400 }
      );
    }

    // Process each document
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('document_')) {
        const file = value as File;
        const index = key.split('_')[1];
        const metadataStr = formData.get(`metadata_${index}`) as string;
        const metadata = metadataStr ? JSON.parse(metadataStr) : {};

        // Create uploads directory
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'scanned-documents');
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true });
        }

        // Save file
        const timestamp = Date.now();
        const fileName = `scan-${timestamp}-${index}.jpg`;
        const filePath = join(uploadsDir, fileName);
        const bytes = await file.arrayBuffer();
        await writeFile(filePath, Buffer.from(bytes));

        const fileUrl = `/uploads/scanned-documents/${fileName}`;

        // Prepare notes with OCR metadata
        const ocrMetadata = {
          extractedText: metadata.extractedText,
          confidence: metadata.confidence,
          qualityScore: metadata.qualityScore,
          ...(metadata.metadata || {})
        };

        // Create document record in database
        const document = await prisma.document.create({
          data: {
            caseId: caseId,
            name: metadata.name || `Scanned Document ${index}`,
            type: file.type || 'image/jpeg',
            category: metadata.type || 'OTHER',
            url: fileUrl,
            size: file.size,
            uploadedBy: session.user.id,
            notes: JSON.stringify(ocrMetadata),
            scope: 'PATIENT_UPLOAD',
            visibleToPatient: true,
          },
        });

        uploadedDocs.push(document);
      }
    }

    return NextResponse.json({
      success: true,
      documents: uploadedDocs,
      count: uploadedDocs.length,
      message: 'Documents uploaded successfully!',
    });
  } catch (error) {
    console.error('Error uploading scanned documents:', error);
    return NextResponse.json(
      { message: 'Failed to upload documents' },
      { status: 500 }
    );
  }
}

