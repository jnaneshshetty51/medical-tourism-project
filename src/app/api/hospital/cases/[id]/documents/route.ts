import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { ensureCaseAccess, requireHospitalSession } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId } = hospitalContext;
        const { id: caseId } = await params;

        await ensureCaseAccess(caseId, hospitalId);

        const documents = await prisma.document.findMany({
            where: {
                caseId,
                visibleToHospital: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ documents });
    } catch (error) {
        console.error('Error fetching hospital documents', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { id: caseId } = await params;
        const { hospitalId, membership } = hospitalContext;
        const body = await request.json();
        const {
            name,
            url,
            type,
            size,
            category,
            visibleToPatient = false,
            notes,
        } = body;

        if (!name || !url) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        await ensureCaseAccess(caseId, hospitalId);

        const document = await prisma.document.create({
            data: {
                caseId,
                name,
                url,
                type: type || 'application/octet-stream',
                size,
                category: category || 'HOSPITAL_UPLOAD',
                uploadedBy: membership.hospital.name,
                scope: 'HOSPITAL_UPLOAD',
                visibleToPatient,
                visibleToHospital: true,
                notes,
            },
        });

        await logCaseHistory(
            caseId,
            'DOCUMENT_UPLOADED',
            `${membership.hospital.name} uploaded ${name}`,
            membership.hospital.name
        );

        return NextResponse.json({ document });
    } catch (error) {
        console.error('Error uploading hospital document', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

