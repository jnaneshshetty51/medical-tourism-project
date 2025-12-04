import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { newDate, newStartTime, newEndTime } = body;

    // Update appointment
    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        date: new Date(newDate),
        startTime: newStartTime,
        endTime: newEndTime,
        updatedAt: new Date(),
      },
      include: {
        patient: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Send reschedule notification
    if (appointment.patient.email) {
      await sendEmail(
        appointment.patient.email,
        'Appointment Rescheduled - AstraVeda',
        `
          <h2>Your Appointment Has Been Rescheduled</h2>
          <p>Dear ${appointment.patient.name},</p>
          <p>Your appointment has been successfully rescheduled to:</p>
          <ul>
            <li><strong>New Date:</strong> ${newDate}</li>
            <li><strong>New Time:</strong> ${newStartTime} - ${newEndTime}</li>
          </ul>
          <p>You will receive updated reminders.</p>
          <p>Best regards,<br/>AstraVeda Team</p>
        `
      );
    }

    // Update reminders
    // await updateAppointmentReminders(id, new Date(newDate));

    return NextResponse.json({
      success: true,
      appointment,
      message: 'Appointment rescheduled successfully!',
    });
  } catch (error) {
    console.error('Error rescheduling appointment:', error);
    return NextResponse.json(
      { message: 'Failed to reschedule appointment' },
      { status: 500 }
    );
  }
}

