import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { message: 'Please log in to book appointments' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { date, slotId, startTime, endTime, hospitalId, doctorId, timeZone, notes } = body;

    // Create appointment in database
    const appointment = await prisma.appointment.create({
      data: {
        patientId: session.user.id,
        date: new Date(date),
        startTime,
        endTime,
        hospitalId,
        doctorId,
        timeZone: timeZone || 'Asia/Kolkata',
        status: 'CONFIRMED',
        notes,
        type: 'CONSULTATION',
      },
      include: {
        patient: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
        hospital: {
          select: {
            name: true,
          },
        },
      },
    });

    // Send confirmation email
    if (appointment.patient.email) {
      await sendEmail(
        appointment.patient.email,
        'Appointment Confirmed - AstraVeda',
        `
          <h2>Your Appointment is Confirmed!</h2>
          <p>Dear ${appointment.patient.name},</p>
          <p>Your appointment has been successfully scheduled:</p>
          <ul>
            <li><strong>Date:</strong> ${date}</li>
            <li><strong>Time:</strong> ${startTime} - ${endTime} (${timeZone})</li>
            <li><strong>Hospital:</strong> ${appointment.hospital?.name || 'TBD'}</li>
          </ul>
          <p>You will receive reminders before your appointment.</p>
          <p>Best regards,<br/>AstraVeda Team</p>
        `
      );
    }

    // Schedule reminders (3 days, 1 day, 2 hours before)
    await scheduleReminders(appointment);

    return NextResponse.json({
      success: true,
      appointment,
      message: 'Appointment booked successfully! Confirmation sent via email.',
    });
  } catch (error) {
    console.error('Error booking appointment:', error);
    return NextResponse.json(
      { message: 'Failed to book appointment' },
      { status: 500 }
    );
  }
}

async function scheduleReminders(appointment: any) {
  // In production, use a job queue (Bull, Agenda, etc.)
  // For now, just log the reminder schedule
  const appointmentDate = new Date(appointment.date);
  const reminderTimes = [
    { days: 3, label: '3 days before' },
    { days: 1, label: '1 day before' },
    { hours: 2, label: '2 hours before' },
  ];

  console.log('Reminder schedule created for appointment:', appointment.id);
  
  // In production, create reminder records in database
  // await prisma.appointmentReminder.createMany({
  //   data: reminderTimes.map(time => ({
  //     appointmentId: appointment.id,
  //     sendAt: subDays(appointmentDate, time.days),
  //     type: 'EMAIL_SMS',
  //     status: 'PENDING',
  //   })),
  // });
}

