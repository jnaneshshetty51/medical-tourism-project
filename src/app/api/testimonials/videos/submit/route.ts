import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const formData = await request.formData();

    // Extract form data
    const patientName = formData.get('patientName') as string;
    const patientCountry = formData.get('patientCountry') as string;
    const patientCity = formData.get('patientCity') as string;
    const videoTitle = formData.get('videoTitle') as string;
    const videoDescription = formData.get('videoDescription') as string;
    const treatmentType = formData.get('treatmentType') as string;
    const hospitalName = formData.get('hospitalName') as string;
    const hospitalCity = formData.get('hospitalCity') as string;
    const doctorName = formData.get('doctorName') as string;
    const treatmentDate = formData.get('treatmentDate') as string;
    const recoveryDuration = formData.get('recoveryDuration') as string;
    const overallRating = parseInt(formData.get('overallRating') as string);
    const treatmentRating = parseInt(formData.get('treatmentRating') as string);
    const hospitalRating = parseInt(formData.get('hospitalRating') as string);
    const supportRating = parseInt(formData.get('supportRating') as string);
    const reviewText = formData.get('reviewText') as string;
    const photosConsent = formData.get('photosConsent') === 'true';
    const consentGiven = formData.get('consentGiven') === 'true';
    const allowContact = formData.get('allowContact') === 'true';

    if (!consentGiven) {
      return NextResponse.json(
        { message: 'Consent is required to share your story' },
        { status: 400 }
      );
    }

    // Handle video file upload
    const videoFile = formData.get('video') as File;
    if (!videoFile) {
      return NextResponse.json(
        { message: 'Video file is required' },
        { status: 400 }
      );
    }

    // Create uploads directory
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'testimonials');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Save video file
    const timestamp = Date.now();
    const videoFileName = `video-${timestamp}-${videoFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const videoPath = join(uploadsDir, videoFileName);
    const videoBytes = await videoFile.arrayBuffer();
    await writeFile(videoPath, Buffer.from(videoBytes));
    const videoUrl = `/uploads/testimonials/${videoFileName}`;

    // Handle before photos
    const beforePhotoUrls: string[] = [];
    for (let i = 0; i < 5; i++) {
      const photo = formData.get(`beforePhoto${i}`) as File;
      if (photo) {
        const photoFileName = `before-${timestamp}-${i}-${photo.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        const photoPath = join(uploadsDir, photoFileName);
        const photoBytes = await photo.arrayBuffer();
        await writeFile(photoPath, Buffer.from(photoBytes));
        beforePhotoUrls.push(`/uploads/testimonials/${photoFileName}`);
      }
    }

    // Handle after photos
    const afterPhotoUrls: string[] = [];
    for (let i = 0; i < 5; i++) {
      const photo = formData.get(`afterPhoto${i}`) as File;
      if (photo) {
        const photoFileName = `after-${timestamp}-${i}-${photo.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        const photoPath = join(uploadsDir, photoFileName);
        const photoBytes = await photo.arrayBuffer();
        await writeFile(photoPath, Buffer.from(photoBytes));
        afterPhotoUrls.push(`/uploads/testimonials/${photoFileName}`);
      }
    }

    // Create testimonial in database
    const testimonial = await prisma.videoTestimonial.create({
      data: {
        patientId: session?.user?.id,
        patientName,
        patientCountry,
        patientCity,
        videoUrl,
        videoDuration: 60, // Will be updated later with actual duration
        videoTitle,
        videoDescription,
        treatmentType,
        hospitalName,
        hospitalCity,
        doctorName,
        treatmentDate: new Date(treatmentDate),
        recoveryDuration,
        beforePhotos: beforePhotoUrls.length > 0 ? JSON.stringify(beforePhotoUrls) : null,
        afterPhotos: afterPhotoUrls.length > 0 ? JSON.stringify(afterPhotoUrls) : null,
        photosConsent,
        overallRating,
        treatmentRating,
        hospitalRating,
        supportRating,
        reviewText,
        consentGiven,
        consentDate: new Date(),
        allowContact,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      success: true,
      testimonial,
      message: 'Your story has been submitted successfully! It will be reviewed before publishing.',
    });
  } catch (error) {
    console.error('Error submitting testimonial:', error);
    return NextResponse.json(
      { message: 'Failed to submit story. Please try again.' },
      { status: 500 }
    );
  }
}

