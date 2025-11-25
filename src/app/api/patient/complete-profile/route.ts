import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { message: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await req.json();
        const {
            phone,
            dateOfBirth,
            gender,
            country,
            city,
            address,
            emergencyContact,
            emergencyPhone,
        } = body;

        // Update user profile
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                phone: phone || null,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                gender: gender || null,
                country: country || null,
                city: city || null,
                address: address || null,
                emergencyContact: emergencyContact || null,
                emergencyPhone: emergencyPhone || null,
                profileCompleted: true,
            },
        });

        // Update or create patient profile
        const patient = await prisma.patient.findUnique({
            where: { userId: session.user.id },
        });

        if (patient) {
            await prisma.patient.update({
                where: { id: patient.id },
                data: {
                    phone: phone || patient.phone,
                    gender: gender || patient.gender,
                    country: country || patient.country,
                    city: city || patient.city,
                },
            });
        } else {
            await prisma.patient.create({
                data: {
                    userId: session.user.id,
                    phone: phone || null,
                    gender: gender || null,
                    country: country || null,
                    city: city || null,
                },
            });
        }

        return NextResponse.json(
            { message: 'Profile completed successfully' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Complete profile error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

