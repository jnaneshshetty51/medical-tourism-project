import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET patient journey timeline across all cases
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get all cases for the patient
        const cases = await prisma.case.findMany({
            where: {
                patientId: session.user.id,
            },
            include: {
                journeyMilestones: {
                    orderBy: { expectedDate: 'asc' },
                },
                quotes: {
                    select: {
                        id: true,
                        createdAt: true,
                        status: true,
                    },
                },
                payments: {
                    select: {
                        id: true,
                        createdAt: true,
                        status: true,
                        amount: true,
                    },
                },
                appointments: {
                    select: {
                        id: true,
                        date: true,
                        status: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Build comprehensive journey timeline
        const timeline = [];

        for (const caseItem of cases) {
            // Case creation milestone
            timeline.push({
                id: `case-${caseItem.id}`,
                caseId: caseItem.id,
                caseTitle: caseItem.treatmentType || 'Treatment Case',
                name: 'Case Created',
                description: `Treatment enquiry for ${caseItem.treatmentType || 'treatment'}`,
                category: 'ENQUIRY',
                status: 'COMPLETED',
                expectedDate: caseItem.createdAt,
                actualDate: caseItem.createdAt,
                type: 'CASE',
            });

            // Add journey milestones
            for (const milestone of caseItem.journeyMilestones) {
                timeline.push({
                    id: milestone.id,
                    caseId: caseItem.id,
                    caseTitle: caseItem.treatmentType || 'Treatment Case',
                    name: milestone.name,
                    description: milestone.description,
                    category: milestone.category,
                    status: milestone.status,
                    expectedDate: milestone.expectedDate,
                    actualDate: milestone.actualDate,
                    type: 'MILESTONE',
                });
            }

            // Add quote milestones
            for (const quote of caseItem.quotes) {
                timeline.push({
                    id: `quote-${quote.id}`,
                    caseId: caseItem.id,
                    caseTitle: caseItem.treatmentType || 'Treatment Case',
                    name: 'Quote Received',
                    description: `Quote ${quote.status === 'ACCEPTED' ? 'accepted' : 'received'}`,
                    category: 'QUOTE',
                    status: quote.status === 'ACCEPTED' ? 'COMPLETED' : 'PENDING',
                    expectedDate: quote.createdAt,
                    actualDate: quote.status === 'ACCEPTED' ? quote.createdAt : null,
                    type: 'QUOTE',
                });
            }

            // Add payment milestones
            for (const payment of caseItem.payments) {
                if (payment.status === 'SUCCESS') {
                    timeline.push({
                        id: `payment-${payment.id}`,
                        caseId: caseItem.id,
                        caseTitle: caseItem.treatmentType || 'Treatment Case',
                        name: 'Payment Received',
                        description: `Payment of ${payment.amount} processed`,
                        category: 'PAYMENT',
                        status: 'COMPLETED',
                        expectedDate: payment.createdAt,
                        actualDate: payment.createdAt,
                        type: 'PAYMENT',
                    });
                }
            }

            // Add appointment milestones
            for (const appointment of caseItem.appointments) {
                timeline.push({
                    id: `appointment-${appointment.id}`,
                    caseId: caseItem.id,
                    caseTitle: caseItem.treatmentType || 'Treatment Case',
                    name: 'Appointment Scheduled',
                    description: `Appointment ${appointment.status === 'CONFIRMED' ? 'confirmed' : 'scheduled'}`,
                    category: 'TREATMENT',
                    status: appointment.status === 'CONFIRMED' ? 'COMPLETED' : 'PENDING',
                    expectedDate: appointment.date,
                    actualDate: appointment.status === 'CONFIRMED' ? appointment.date : null,
                    type: 'APPOINTMENT',
                });
            }
        }

        // Sort timeline by date
        timeline.sort((a, b) => {
            const dateA = a.expectedDate ? new Date(a.expectedDate).getTime() : 0;
            const dateB = b.expectedDate ? new Date(b.expectedDate).getTime() : 0;
            return dateB - dateA; // Most recent first
        });

        // Calculate statistics
        const stats = {
            totalCases: cases.length,
            activeCases: cases.filter(c => c.status !== 'CLOSED').length,
            completedMilestones: timeline.filter(t => t.status === 'COMPLETED').length,
            pendingMilestones: timeline.filter(t => t.status === 'PENDING').length,
            inProgressMilestones: timeline.filter(t => t.status === 'IN_PROGRESS').length,
        };

        return NextResponse.json({
            timeline,
            stats,
            cases: cases.map(c => ({
                id: c.id,
                treatmentType: c.treatmentType,
                status: c.status,
                createdAt: c.createdAt,
            })),
        });
    } catch (error) {
        console.error('Error fetching journey timeline:', error);
        return NextResponse.json(
            { error: 'Failed to fetch journey timeline' },
            { status: 500 }
        );
    }
}

