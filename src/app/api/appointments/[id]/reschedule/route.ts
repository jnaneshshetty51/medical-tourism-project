import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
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

    // Combine date and time into a DateTime
    const dateTime = new Date(`${newDate}T${newStartTime}`);
    
    // Calculate duration in minutes
    const startMinutes = parseInt(newStartTime.split(':')[0]) * 60 + parseInt(newStartTime.split(':')[1]);
    const endMinutes = parseInt(newEndTime.split(':')[0]) * 60 + parseInt(newEndTime.split(':')[1]);
    const duration = endMinutes - startMinutes;

    // Update appointment
    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        date: dateTime,
        duration: duration > 0 ? duration : 30, // Default to 30 minutes if invalid
        updatedAt: new Date(),
      },
      include: {
        case: {
          include: {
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

    // Send reschedule notification
    if (appointment.case.patient.email) {
      await sendEmail(
        appointment.case.patient.email,
        'Appointment Rescheduled - AstraVeda',
        `
          <h2>Your Appointment Has Been Rescheduled</h2>
          <p>Dear ${appointment.case.patient.name},</p>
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

