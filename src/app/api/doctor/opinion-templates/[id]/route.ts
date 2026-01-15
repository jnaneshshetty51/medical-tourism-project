import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/opinion-templates/[id]
 * Get a specific opinion template
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true, hospitalId: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get template and verify access
        const template = await prisma.medicalOpinionTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        // Verify doctor has access to this template
        const hasAccess =
            template.doctorId === doctor.id ||
            (template.hospitalId === doctor.hospitalId && template.isPublic) ||
            (template.doctorId === null && template.hospitalId === null);

        if (!hasAccess) {
            return NextResponse.json(
                { error: 'Access denied' },
                { status: 403 }
            );
        }

        return NextResponse.json({ template });
    } catch (error) {
        console.error('Error fetching opinion template:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/doctor/opinion-templates/[id]
 * Update an opinion template
 */
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true, hospitalId: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get template and verify ownership
        const template = await prisma.medicalOpinionTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        // Only the creator can update
        if (template.doctorId !== doctor.id) {
            return NextResponse.json(
                { error: 'Only the template creator can update it' },
                { status: 403 }
            );
        }

        // Update template
        const updatedTemplate = await prisma.medicalOpinionTemplate.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                category: body.category,
                specialization: body.specialization,
                clinicalAssessmentTemplate: body.clinicalAssessmentTemplate,
                diagnosisTemplate: body.diagnosisTemplate,
                treatmentPlanTemplate: body.treatmentPlanTemplate,
                risksAndBenefitsTemplate: body.risksAndBenefitsTemplate,
                alternativesTemplate: body.alternativesTemplate,
                variables: body.variables ? JSON.stringify(body.variables) : null,
                isPublic: body.isPublic,
                isDefault: body.isDefault,
            },
        });

        return NextResponse.json({ template: updatedTemplate });
    } catch (error) {
        console.error('Error updating opinion template:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/doctor/opinion-templates/[id]
 * Delete an opinion template
 */
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a doctor
        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get template and verify ownership
        const template = await prisma.medicalOpinionTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        // Only the creator can delete
        if (template.doctorId !== doctor.id) {
            return NextResponse.json(
                { error: 'Only the template creator can delete it' },
                { status: 403 }
            );
        }

        // Delete template
        await prisma.medicalOpinionTemplate.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting opinion template:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
