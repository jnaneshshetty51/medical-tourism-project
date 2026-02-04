import { Router, Request, Response } from 'express';
import { prisma, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// Validation helper function for testimonial submission
function validateTestimonialForm(body: any): { isValid: boolean; errors: Array<{ field: string; message: string }> } {
  const errors: Array<{ field: string; message: string }> = [];

  // Patient name validation
  if (!body.patientName || typeof body.patientName !== 'string' || body.patientName.trim().length < 2) {
    errors.push({ field: 'patientName', message: 'Name must be at least 2 characters' });
  } else if (body.patientName.trim().length > 100) {
    errors.push({ field: 'patientName', message: 'Name must be less than 100 characters' });
  }

  // Email validation (optional but recommended)
  if (body.email && typeof body.email === 'string') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      errors.push({ field: 'email', message: 'Invalid email address' });
    }
  }

  // Content validation
  if (!body.content || typeof body.content !== 'string' || body.content.trim().length < 20) {
    errors.push({ field: 'content', message: 'Testimonial must be at least 20 characters' });
  } else if (body.content.trim().length > 2000) {
    errors.push({ field: 'content', message: 'Testimonial must be less than 2000 characters' });
  }

  // Rating validation
  if (body.rating === undefined || body.rating === null) {
    errors.push({ field: 'rating', message: 'Rating is required' });
  } else if (typeof body.rating !== 'number' || body.rating < 1 || body.rating > 5) {
    errors.push({ field: 'rating', message: 'Rating must be between 1 and 5' });
  }

  // Treatment type validation
  if (!body.treatmentType || typeof body.treatmentType !== 'string' || body.treatmentType.trim().length === 0) {
    errors.push({ field: 'treatmentType', message: 'Treatment type is required' });
  }

  // Hospital name validation (optional but recommended)
  if (body.hospital && typeof body.hospital !== 'string') {
    errors.push({ field: 'hospital', message: 'Hospital name must be a string' });
  }

  // Country validation (optional)
  if (body.patientCountry && typeof body.patientCountry !== 'string') {
    errors.push({ field: 'patientCountry', message: 'Country must be a string' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * GET /api/public/testimonials
 * Get published testimonials for public display
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { 
      limit = '50', 
      offset = '0',
      treatmentType,
      country,
      minRating,
      featured
    } = req.query;

    const where: any = {
      status: 'PUBLISHED',
    };

    // Filter by treatment type
    if (treatmentType && typeof treatmentType === 'string') {
      where.treatmentType = {
        contains: treatmentType,
        mode: 'insensitive',
      };
    }

    // Filter by country
    if (country && typeof country === 'string') {
      where.patientCountry = country;
    }

    // Filter by minimum rating
    if (minRating) {
      const minRatingNum = parseInt(minRating as string, 10);
      if (!isNaN(minRatingNum)) {
        where.rating = { gte: minRatingNum };
      }
    }

    // Filter featured testimonials
    if (featured === 'true') {
      where.isFeatured = true;
    }

    const limitNum = parseInt(limit as string, 10) || 50;
    const offsetNum = parseInt(offset as string, 10) || 0;

    const [testimonials, total] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        orderBy: [
          { isFeatured: 'desc' },
          { rating: 'desc' },
          { publishedAt: 'desc' },
          { createdAt: 'desc' },
        ],
        take: limitNum,
        skip: offsetNum,
        select: {
          id: true,
          patientName: true,
          patientCountry: true,
          patientAge: true,
          content: true,
          rating: true,
          treatmentType: true,
          treatmentDate: true,
          photos: true,
          videoUrl: true,
          isVerified: true,
          isFeatured: true,
          publishedAt: true,
          createdAt: true,
          hospital: {
            select: {
              id: true,
              name: true,
              city: true,
              country: true,
            },
          },
        },
      }),
      prisma.testimonial.count({ where }),
    ]);

    // Parse JSON fields
    const testimonialsWithParsed = testimonials.map((t) => ({
      ...t,
      photos: t.photos ? JSON.parse(t.photos) : [],
      hospital: t.hospital ? {
        id: t.hospital.id,
        name: t.hospital.name,
        city: t.hospital.city,
        country: t.hospital.country,
      } : null,
    }));

    // Calculate average rating
    const avgRating = testimonialsWithParsed.length > 0
      ? testimonialsWithParsed.reduce((sum, t) => sum + t.rating, 0) / testimonialsWithParsed.length
      : 0;

    return res.json({
      success: true,
      testimonials: testimonialsWithParsed,
      pagination: {
        total,
        limit: limitNum,
        offset: offsetNum,
        hasMore: offsetNum + limitNum < total,
      },
      summary: {
        averageRating: Math.round(avgRating * 10) / 10,
        totalCount: total,
      },
    });
  } catch (error: any) {
    console.error('Error fetching testimonials:', error);
    return res.status(500).json({
      error: 'Failed to fetch testimonials',
      message: error.message || 'Internal server error',
    });
  }
});

/**
 * POST /api/public/testimonials
 * Submit a new testimonial (will be pending review)
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validation = validateTestimonialForm(req.body);
    
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.errors,
      });
    }

    const {
      patientName,
      email,
      patientCountry,
      patientAge,
      content,
      rating,
      treatmentType,
      treatmentDate,
      hospital,
      hospitalId,
      photos,
      videoUrl,
      hasPhotoConsent,
      hasVideoConsent,
      hasPublishConsent,
    } = req.body;

    // If hospital name is provided but no hospitalId, try to find hospital
    let finalHospitalId: string | null = null;
    if (hospitalId) {
      // Validate that the hospital exists
      const hospitalExists = await prisma.hospital.findUnique({
        where: { id: hospitalId },
        select: { id: true },
      });
      if (hospitalExists) {
        finalHospitalId = hospitalId;
      }
    } else if (hospital && typeof hospital === 'string') {
      // Try to find hospital by name
      const foundHospital = await prisma.hospital.findFirst({
        where: {
          name: {
            contains: hospital,
            mode: 'insensitive',
          },
        },
        select: { id: true },
      });
      if (foundHospital) {
        finalHospitalId = foundHospital.id;
      }
    }

    // If no hospital found, try to get the first hospital as a fallback
    // This allows testimonials to be submitted even if hospital name doesn't match exactly
    if (!finalHospitalId) {
      const firstHospital = await prisma.hospital.findFirst({
        select: { id: true },
        orderBy: { createdAt: 'asc' },
      });
      if (firstHospital) {
        finalHospitalId = firstHospital.id;
      }
    }

    // If still no hospital found, return error
    if (!finalHospitalId) {
      return res.status(400).json({
        error: 'Hospital is required',
        message: 'Please provide a valid hospital name or ID. If you are unsure, please contact us.',
      });
    }

    // Create testimonial with PENDING status (requires admin approval)
    const testimonial = await prisma.testimonial.create({
      data: {
        hospitalId: finalHospitalId,
        patientName: patientName.trim(),
        patientCountry: patientCountry?.trim() || null,
        patientAge: patientAge ? parseInt(patientAge, 10) : null,
        content: content.trim(),
        rating: parseFloat(rating),
        treatmentType: treatmentType.trim(),
        treatmentDate: treatmentDate ? new Date(treatmentDate) : null,
        photos: photos && Array.isArray(photos) ? JSON.stringify(photos) : null,
        videoUrl: videoUrl?.trim() || null,
        hasPhotoConsent: hasPhotoConsent || false,
        hasVideoConsent: hasVideoConsent || false,
        hasPublishConsent: hasPublishConsent !== false, // Default to true
        status: 'PENDING', // Requires admin approval before publishing
      },
    });

    // Send email notification to admin
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@hospenz.com';
      await sendEmail({
        to: adminEmail,
        subject: 'New Testimonial Submission - Review Required',
        html: `
          <h2>New Testimonial Submission</h2>
          <p><strong>Patient Name:</strong> ${patientName}</p>
          ${email ? `<p><strong>Email:</strong> ${email}</p>` : ''}
          ${patientCountry ? `<p><strong>Country:</strong> ${patientCountry}</p>` : ''}
          <p><strong>Treatment Type:</strong> ${treatmentType}</p>
          ${hospital ? `<p><strong>Hospital:</strong> ${hospital}</p>` : ''}
          <p><strong>Rating:</strong> ${rating}/5</p>
          <p><strong>Testimonial:</strong></p>
          <p>${content.replace(/\n/g, '<br>')}</p>
          <hr>
          <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
          <p><small>Testimonial ID: ${testimonial.id}</small></p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the request if email fails
    }

    // Send confirmation email to user (if email provided)
    if (email) {
      try {
        await sendEmail({
          to: email,
          subject: 'Thank you for sharing your story with Hospenz',
          html: `
            <h2>Thank you for sharing your story!</h2>
            <p>Dear ${patientName},</p>
            <p>We have received your testimonial and truly appreciate you taking the time to share your experience with us.</p>
            <p>Your testimonial is currently under review and will be published on our website once approved. This typically takes 1-2 business days.</p>
            <p>If you have any questions or would like to update your testimonial, please don't hesitate to contact us.</p>
            <hr>
            <p>Best regards,<br>The Hospenz Team</p>
          `,
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Your testimonial has been submitted successfully. It will be reviewed before being published.',
      testimonialId: testimonial.id,
    });
  } catch (error: any) {
    console.error('Error submitting testimonial:', error);
    return res.status(500).json({
      error: 'Failed to submit testimonial',
      message: error.message || 'Internal server error',
    });
  }
});

export default router;
