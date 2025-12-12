import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/leads/[id] - Get single lead details
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const lead = await prisma.hospitalLead.findUnique({
            where: { id },
            include: {
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
                activities: {
                    orderBy: { performedAt: 'desc' },
                    include: {
                        lead: {
                            select: {
                                id: true,
                                name: true
                            }
                        }
                    }
                },
                followUpTasks: {
                    orderBy: { dueDate: 'asc' },
                },
            },
        });

        if (!lead) {
            return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
        }

        // Parse JSON fields
        const leadData = {
            ...lead,
            scoreBreakdown: lead.scoreBreakdown ? JSON.parse(lead.scoreBreakdown) : null,
            utm: lead.utm ? JSON.parse(lead.utm) : null,
            tags: lead.tags ? JSON.parse(lead.tags) : [],
        };

        return NextResponse.json({ lead: leadData });
    } catch (error) {
        console.error('Error fetching lead:', error);
        return NextResponse.json({ error: 'Failed to fetch lead' }, { status: 500 });
    }
}

// PATCH /api/admin/leads/[id] - Update lead
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const updates = await request.json();

        // Prevent updating protected fields
        delete updates.id;
        delete updates.createdAt;
        delete updates.updatedAt;
        delete updates.hospitalId; // Use specialized endpoint for moving leads if needed

        // If tags are provided, ensure they are stringified
        if (updates.tags && typeof updates.tags === 'object') {
            updates.tags = JSON.stringify(updates.tags);
        }

        // If updating status to CONVERTED, set convertedAt
        if (updates.status === 'CONVERTED') {
            updates.convertedAt = new Date();
        }

        const lead = await prisma.hospitalLead.update({
            where: { id },
            data: updates,
        });

        // Log detailed activity if status changed
        if (updates.status) {
            await prisma.leadActivity.create({
                data: {
                    leadId: id,
                    type: 'STATUS_CHANGED',
                    description: `Status updated to ${updates.status}`,
                    performedBy: session.user.id,
                }
            });
        }

        return NextResponse.json({ lead });
    } catch (error) {
        console.error('Error updating lead:', error);
        return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 });
    }
}
