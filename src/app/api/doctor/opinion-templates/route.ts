import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/opinion-templates
 * Get all opinion templates available to the doctor
 */
export async function GET(request: Request) {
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

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true, hospitalId: true, specialization: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const specialization = searchParams.get('specialization');

        // Build query - get templates available to this doctor
        const where: any = {
            isActive: true,
            OR: [
                // Doctor's own templates
                { doctorId: doctor.id },
                // Hospital-wide templates
                { hospitalId: doctor.hospitalId, isPublic: true },
                // System-wide templates (no doctorId and no hospitalId)
                { doctorId: null, hospitalId: null },
            ],
        };

        if (category) {
            where.category = category;
        }

        if (specialization) {
            where.specialization = specialization;
        }

        const templates = await prisma.medicalOpinionTemplate.findMany({
            where,
            orderBy: [
                { isDefault: 'desc' },
                { usageCount: 'desc' },
                { updatedAt: 'desc' },
            ],
        });

        return NextResponse.json({ templates });
    } catch (error) {
        console.error('Error fetching opinion templates:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/doctor/opinion-templates
 * Create a new opinion template
 */
export async function POST(request: Request) {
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

        const body = await request.json();
        const {
            name,
            description,
            category,
            specialization,
            clinicalAssessmentTemplate,
            diagnosisTemplate,
            treatmentPlanTemplate,
            risksAndBenefitsTemplate,
            alternativesTemplate,
            variables,
            isPublic,
            isDefault,
        } = body;

        if (!name || !category || !clinicalAssessmentTemplate) {
            return NextResponse.json(
                { error: 'Name, category, and clinical assessment template are required' },
                { status: 400 }
            );
        }

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true, hospitalId: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Create template
        const template = await prisma.medicalOpinionTemplate.create({
            data: {
                doctorId: doctor.id,
                hospitalId: isPublic ? doctor.hospitalId : null,
                name,
                description,
                category,
                specialization: specialization || null,
                clinicalAssessmentTemplate,
                diagnosisTemplate: diagnosisTemplate || null,
                treatmentPlanTemplate: treatmentPlanTemplate || null,
                risksAndBenefitsTemplate: risksAndBenefitsTemplate || null,
                alternativesTemplate: alternativesTemplate || null,
                variables: variables ? JSON.stringify(variables) : null,
                isPublic: isPublic || false,
                isDefault: isDefault || false,
                createdBy: session.user.id,
            },
        });

        return NextResponse.json({ template }, { status: 201 });
    } catch (error) {
        console.error('Error creating opinion template:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
