import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { logCaseHistory } from '@/lib/notifications';

/**
 * POST /api/hospital/cases/[id]/invoice
 * Allows a hospital to upload/create an invoice record for a case.
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const body = await request.json();
        const { invoiceData } = body;

        if (!invoiceData || typeof invoiceData.amount !== 'number') {
            return NextResponse.json(
                { error: 'invoiceData with a valid amount is required' },
                { status: 400 }
            );
        }

        // Create a Payment record using confirmed schema fields
        await prisma.payment.create({
            data: {
                caseId,
                amount: invoiceData.amount,
                currency: invoiceData.currency || 'USD',
                status: 'PENDING',
                type: 'HOSPITAL_INVOICE',
                description: invoiceData.notes || 'Hospital Invoice',
                invoiceUrl: invoiceData.invoiceUrl || null,
            },
        });

        // Log case history
        await logCaseHistory(
            caseId,
            'INVOICE_UPLOADED',
            `Hospital uploaded an invoice for ${invoiceData.currency || 'USD'} ${invoiceData.amount}`,
            session?.user?.email || 'HOSPITAL'
        );

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error uploading invoice:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
