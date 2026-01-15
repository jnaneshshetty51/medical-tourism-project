import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET all appointments for hospital's cases
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital ID from user
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const doctorId = searchParams.get('doctorId');

        // Get all cases assigned to this hospital
        const hospitalAssignments = await prisma.caseHospitalAssignment.findMany({
            where: { hospitalId: hospitalUser.hospitalId },
            select: { caseId: true },
        });

        const caseIds = hospitalAssignments.map(a => a.caseId);

        const where: any = {
            caseId: { in: caseIds },
        };

        if (status && status !== 'all') {
            where.status = status;
        }

        if (startDate || endDate) {
            where.date = {};
            if (startDate) where.date.gte = new Date(startDate);
            if (endDate) where.date.lte = new Date(endDate);
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                phone: true,
                            },
                        },
                    },
                },
            },
            orderBy: { date: 'asc' },
        });

        // Get statistics
        const stats = {
            total: appointments.length,
            pending: appointments.filter(a => a.status === 'PENDING').length,
            confirmed: appointments.filter(a => a.status === 'CONFIRMED').length,
            completed: appointments.filter(a => a.status === 'COMPLETED').length,
            cancelled: appointments.filter(a => a.status === 'CANCELLED').length,
        };

        return NextResponse.json({ appointments, stats });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        return NextResponse.json(
            { error: 'Failed to fetch appointments' },
            { status: 500 }
        );
    }
}

// POST create new appointment
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            select: { hospitalId: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
        }

        const body = await request.json();
        const {
            caseId,
            title,
            description,
            date,
            duration,
            type,
            meetingLink,
            videoCallProvider,
            preAppointmentNotes,
        } = body;

        if (!caseId || !title || !date) {
            return NextResponse.json(
                { error: 'Case ID, title, and date are required' },
                { status: 400 }
            );
        }

        // Verify case is assigned to this hospital
        const assignment = await prisma.caseHospitalAssignment.findFirst({
            where: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
            },
        });

        if (!assignment) {
            return NextResponse.json(
                { error: 'Case not assigned to this hospital' },
                { status: 403 }
            );
        }

        const appointment = await prisma.appointment.create({
            data: {
                caseId,
                title,
                description,
                date: new Date(date),
                duration: duration || 30,
                type: type || 'CONSULTATION',
                status: 'PENDING',
                meetingLink,
                videoCallProvider,
                preAppointmentNotes,
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        // Create notification for patient
        const caseData = await prisma.case.findUnique({
            where: { id: caseId },
            select: { patientId: true },
        });

        if (caseData) {
            // Notification creation would go here
        }

        return NextResponse.json({ appointment }, { status: 201 });
    } catch (error) {
        console.error('Error creating appointment:', error);
        return NextResponse.json(
            { error: 'Failed to create appointment' },
            { status: 500 }
        );
    }
}












