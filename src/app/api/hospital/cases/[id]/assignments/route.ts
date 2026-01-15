import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession, ensureCaseAccess } from '@/lib/hospital';
import { validateDoctorForCase } from '@/lib/doctor-validation';

// GET /api/hospital/cases/[id]/assignments
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id: caseId } = await params;

        // Ensure hospital has access to this case
        await ensureCaseAccess(caseId, hospitalId);

        const assignments = await prisma.caseAssignment.findMany({
            where: { caseId },
            include: {
                doctor: {
                    select: {
                        id: true,
                        name: true,
                        specialization: true,
                        title: true,
                    },
                },
            },
            orderBy: { assignedAt: 'desc' },
        });

        return NextResponse.json({ assignments });
    } catch (error: any) {
        console.error('Error fetching case assignments:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}

// POST /api/hospital/cases/[id]/assignments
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
        const { doctorId, role, notes } = body;

        if (!doctorId) {
            return NextResponse.json({ error: 'Doctor ID is required' }, { status: 400 });
        }

        // Verify doctor belongs to this hospital
        const doctor = await prisma.doctor.findFirst({
            where: { id: doctorId, hospitalId },
        });

        if (!doctor) {
            return NextResponse.json(
                { error: 'Doctor not found in your hospital' },
                { status: 404 }
            );
        }

        // Perform logic-based validation
        const validation = await validateDoctorForCase(doctorId, caseId);
        if (!validation.isValid) {
            return NextResponse.json(
                {
                    error: validation.error,
                    code: validation.code,
                    limit: validation.limit,
                    current: validation.current,
                },
                { status: 400 }
            );
        }

        const assignment = await prisma.caseAssignment.create({
            data: {
                caseId,
                doctorId,
                role: role || 'PRIMARY',
                notes,
                assignedBy: session?.user?.id || 'HOSPITAL',
                dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000), // Default 12h SLA
            },
            include: {
                doctor: {
                    select: {
                        name: true,
                        specialization: true,
                    },
                },
            },
        });

        return NextResponse.json({ assignment }, { status: 201 });
    } catch (error: any) {
        console.error('Error creating case assignment:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
