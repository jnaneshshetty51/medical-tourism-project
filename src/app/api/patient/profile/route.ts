import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

// GET patient profile
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                dateOfBirth: true,
                gender: true,
                country: true,
                city: true,
                address: true,
                emergencyContact: true,
                emergencyPhone: true,
                twoFactorEnabled: true,
                profileCompleted: true,
                notificationPreferences: true,
                preferredLanguage: true,
                patientProfile: {
                    select: {
                        age: true,
                        medicalHistory: true,
                    },
                },
                notificationPreference: true,
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ user });
    } catch (error) {
        console.error('Error fetching profile:', error);
        return NextResponse.json(
            { error: 'Failed to fetch profile' },
            { status: 500 }
        );
    }
}

// PATCH update patient profile
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            name,
            phone,
            dateOfBirth,
            gender,
            country,
            city,
            address,
            emergencyContact,
            emergencyPhone,
            password,
            notificationPreferences,
            preferredLanguage,
        } = body;

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (phone !== undefined) updateData.phone = phone;
        if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
        if (gender !== undefined) updateData.gender = gender;
        if (country !== undefined) updateData.country = country;
        if (city !== undefined) updateData.city = city;
        if (address !== undefined) updateData.address = address;
        if (emergencyContact !== undefined) updateData.emergencyContact = emergencyContact;
        if (emergencyPhone !== undefined) updateData.emergencyPhone = emergencyPhone;

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        if (notificationPreferences) {
            updateData.notificationPreferences = JSON.stringify(notificationPreferences);
        }

        if (preferredLanguage) {
            updateData.preferredLanguage = preferredLanguage;
        }

        const user = await prisma.user.update({
            where: { id: session.user.id },
            data: updateData,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                dateOfBirth: true,
                gender: true,
                country: true,
                city: true,
                address: true,
                emergencyContact: true,
                emergencyPhone: true,
                preferredLanguage: true,
            },
        });

        // Update notification preferences if provided
        if (notificationPreferences) {
            await prisma.notificationPreference.upsert({
                where: { userId: session.user.id },
                update: notificationPreferences,
                create: {
                    userId: session.user.id,
                    ...notificationPreferences,
                },
            });
        }

        return NextResponse.json({ user, success: true });
    } catch (error) {
        console.error('Error updating profile:', error);
        return NextResponse.json(
            { error: 'Failed to update profile' },
            { status: 500 }
        );
    }
}












