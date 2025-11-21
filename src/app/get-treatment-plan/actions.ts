'use server';

import prisma from '@/lib/prisma';

export async function submitEnquiry(formData: FormData) {
    const rawData = {
        fullName: formData.get('fullName') as string,
        email: formData.get('email') as string,
        whatsapp: formData.get('whatsapp') as string,
        age: formData.get('age') as string,
        gender: formData.get('gender') as string,
        country: formData.get('country') as string,
        city: formData.get('city') as string,

        treatmentType: formData.get('treatmentType') as string,
        preferredDestination: formData.get('preferredDestination') as string,

        diagnosis: formData.get('diagnosis') as string,
        existingConditions: formData.get('existingConditions') as string, // JSON string
        documents: formData.get('documents') as string, // JSON string
    };

    try {
        // Check if user exists
        let user = await prisma.user.findUnique({
            where: { email: rawData.email },
        });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: rawData.email,
                    name: rawData.fullName,
                    role: 'PATIENT',
                },
            });
        }

        // Check if patient profile exists
        let patient = await prisma.patient.findUnique({
            where: { userId: user.id },
        });

        if (!patient) {
            patient = await prisma.patient.create({
                data: {
                    userId: user.id,
                    age: parseInt(rawData.age) || 0,
                    gender: rawData.gender,
                    country: rawData.country,
                    city: rawData.city,
                    phone: rawData.whatsapp,
                    medicalHistory: JSON.stringify({
                        existingConditions: JSON.parse(rawData.existingConditions || '[]'),
                    }),
                },
            });
        }

        // Create Case
        await prisma.case.create({
            data: {
                patientId: user.id,
                status: 'NEW',
                treatmentType: rawData.treatmentType,
                destinationCity: rawData.preferredDestination,
                medicalInfo: JSON.stringify({
                    diagnosis: rawData.diagnosis,
                }),
                documents: rawData.documents ? JSON.stringify(JSON.parse(rawData.documents)) : null,
            },
        });

    } catch (error) {
        console.error('Error submitting enquiry:', error);
        throw new Error('Failed to submit enquiry');
    }

    return { success: true };
}
