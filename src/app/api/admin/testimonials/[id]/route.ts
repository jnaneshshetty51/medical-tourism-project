import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdminRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { testimonialStatusEmail } from '@/lib/email-templates';

/**
 * PATCH /api/admin/testimonials/[id]
 * Approve or reject a testimonial
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !isAdminRole(session.user.role as Role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { action, reason, featured, displayOrder } = await request.json();

        if (!['APPROVE', 'REJECT'].includes(action)) {
            return NextResponse.json({ error: 'action must be APPROVE or REJECT' }, { status: 400 });
        }

        const testimonial = await prisma.videoTestimonial.findUnique({ where: { id } });
        if (!testimonial) {
            return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
        }

        const newStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

        const updated = await prisma.videoTestimonial.update({
            where: { id },
            data: {
                status: newStatus,
                verificationStatus: action === 'APPROVE' ? 'VERIFIED' : 'REJECTED',
                ...(action === 'APPROVE' && { publishedAt: new Date() }),
                ...(typeof featured === 'boolean' && { featured }),
                ...(typeof displayOrder === 'number' && { displayOrder }),
            },
        });

        // Notify patient via email
        if (testimonial.userId) {
            try {
                const user = await prisma.user.findUnique({
                    where: { id: testimonial.userId },
                    select: { name: true, email: true },
                });
                if (user?.email) {
                    const html = testimonialStatusEmail(
                        user.name || 'Patient',
                        newStatus as 'APPROVED' | 'REJECTED',
                        reason
                    );
                    await sendEmail(
                        user.email,
                        action === 'APPROVE'
                            ? 'Your testimonial has been published!'
                            : 'Testimonial submission update',
                        html
                    );
                }
            } catch (emailError) {
                console.error('Error sending testimonial status email:', emailError);
            }
        }

        // Log audit
        try {
            await prisma.auditLog.create({
                data: {
                    userId: session.user.id,
                    action: `TESTIMONIAL_${action}`,
                    resource: 'VideoTestimonial',
                    resourceId: id,
                    details: reason ? JSON.stringify({ reason }) : undefined,
                },
            });
        } catch (auditError) {
            console.error('Error logging audit:', auditError);
        }

        return NextResponse.json({ testimonial: updated, action });
    } catch (error) {
        console.error('Error moderating testimonial:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE /api/admin/testimonials/[id]
 * Permanently delete a testimonial
 */
export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !isAdminRole(session.user.role as Role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        await prisma.videoTestimonial.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting testimonial:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
