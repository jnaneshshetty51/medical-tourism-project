import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * POST /api/doctor/opinion-templates/[id]/apply
 * Apply a template with variable substitution
 */
export async function POST(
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
        const { variables } = body; // { patientName: "John", treatmentType: "Cardiac Surgery", ... }

        // Find the doctor record
        const doctor = await prisma.doctor.findFirst({
            where: { userId: session.user.id },
            select: { id: true, hospitalId: true, name: true },
        });

        if (!doctor) {
            return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 });
        }

        // Get template
        const template = await prisma.medicalOpinionTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        // Verify access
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

        // Variable substitution function
        const substituteVariables = (text: string, vars: Record<string, string>): string => {
            let result = text;
            // Replace {{variableName}} with actual values
            Object.keys(vars).forEach((key) => {
                const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
                result = result.replace(regex, vars[key] || '');
            });
            // Replace common system variables
            const date = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            });
            result = result.replace(/\{\{date\}\}/g, date);
            result = result.replace(/\{\{doctorName\}\}/g, doctor.name || 'Doctor');
            return result;
        };

        // Apply template with variable substitution
        const appliedTemplate = {
            clinicalAssessment: substituteVariables(
                template.clinicalAssessmentTemplate,
                variables || {}
            ),
            diagnosis: template.diagnosisTemplate
                ? substituteVariables(template.diagnosisTemplate, variables || {})
                : null,
            treatmentPlan: template.treatmentPlanTemplate
                ? substituteVariables(template.treatmentPlanTemplate, variables || {})
                : null,
            risksAndBenefits: template.risksAndBenefitsTemplate
                ? substituteVariables(template.risksAndBenefitsTemplate, variables || {})
                : null,
            alternatives: template.alternativesTemplate
                ? substituteVariables(template.alternativesTemplate, variables || {})
                : null,
        };

        // Update usage tracking
        await prisma.medicalOpinionTemplate.update({
            where: { id },
            data: {
                usageCount: { increment: 1 },
                lastUsedAt: new Date(),
            },
        });

        return NextResponse.json({ appliedTemplate });
    } catch (error) {
        console.error('Error applying opinion template:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
