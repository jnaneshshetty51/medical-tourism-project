import { NextRequest, NextResponse } from 'next/server';
import { parseISO, format, addMinutes } from 'date-fns';

// Generate time slots for a given date
function generateTimeSlots(date: string): any[] {
  const slots = [];
  const startHour = 9; // 9 AM
  const endHour = 17; // 5 PM
  const slotDuration = 30; // 30 minutes

  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += slotDuration) {
      const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const endMinutes = minute + slotDuration;
      const endHour = endMinutes >= 60 ? hour + 1 : hour;
      const endMinute = endMinutes >= 60 ? endMinutes - 60 : endMinutes;
      const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;

      slots.push({
        id: `${date}-${startTime}`,
        startTime,
        endTime,
        available: true,
        capacity: 3,
        booked: Math.floor(Math.random() * 2), // Random for demo
        doctorName: 'Dr. Smith', // Would come from database
      });
    }
  }

  return slots;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const hospitalId = searchParams.get('hospitalId');
    const doctorId = searchParams.get('doctorId');

    if (!date) {
      return NextResponse.json(
        { error: 'Date is required' },
        { status: 400 }
      );
    }

    // In production, query database for actual availability
    // For now, generating mock slots
    const slots = generateTimeSlots(date);

    // Filter based on existing appointments (would query database)
    // Mark slots as unavailable if fully booked

    return NextResponse.json({
      success: true,
      slots,
      date,
    });
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}

