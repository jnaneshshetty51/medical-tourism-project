import { Router, Request, Response } from 'express';
import { prisma, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// Validation helper function
function validateContactForm(body: any): { isValid: boolean; errors: Array<{ field: string; message: string }> } {
  const errors: Array<{ field: string; message: string }> = [];

  // Name validation
  if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
  } else if (body.name.trim().length > 100) {
    errors.push({ field: 'name', message: 'Name must be less than 100 characters' });
  }

  // Email validation
  if (!body.email || typeof body.email !== 'string') {
    errors.push({ field: 'email', message: 'Email is required' });
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      errors.push({ field: 'email', message: 'Invalid email address' });
    }
  }

  // Phone validation (optional)
  if (body.phone && typeof body.phone !== 'string') {
    errors.push({ field: 'phone', message: 'Phone must be a string' });
  }

  // Subject validation
  if (!body.subject || typeof body.subject !== 'string' || body.subject.trim().length === 0) {
    errors.push({ field: 'subject', message: 'Subject is required' });
  }

  // Message validation
  if (!body.message || typeof body.message !== 'string' || body.message.trim().length < 10) {
    errors.push({ field: 'message', message: 'Message must be at least 10 characters' });
  } else if (body.message.trim().length > 2000) {
    errors.push({ field: 'message', message: 'Message must be less than 2000 characters' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * POST /api/public/contact
 * Submit a public contact form inquiry
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validation = validateContactForm(req.body);
    
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.errors,
      });
    }

    const { name, email, phone, subject, message } = req.body;

    // Store contact inquiry as a Lead in database
    // Note: Lead model has limited fields, so we store basic info and include full details in email
    const lead = await prisma.lead.create({
      data: {
        name: name || undefined,
        email,
        phone: phone || null,
        source: 'CONTACT_FORM',
        status: 'NEW',
      },
    });

    // Send email notification to admin
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@hospenz.com';
      const subjectMap: Record<string, string> = {
        consultation: 'Free Consultation Request',
        treatment: 'Treatment Inquiry',
        hospital: 'Hospital Information Request',
        travel: 'Travel & Accommodation Inquiry',
        other: 'General Inquiry',
      };

      await sendEmail({
        to: adminEmail,
        subject: `New Contact Form Submission: ${subjectMap[subject] || subject}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
          <p><strong>Subject:</strong> ${subjectMap[subject] || subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
          <hr>
          <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the request if email fails
    }

    // Send confirmation email to user
    try {
      await sendEmail({
        to: email,
        subject: 'Thank you for contacting Hospenz',
        html: `
          <h2>Thank you for contacting Hospenz!</h2>
          <p>Dear ${name},</p>
          <p>We have received your inquiry and our team will get back to you within 24-48 hours.</p>
          <p><strong>Your inquiry:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
          <hr>
          <p>If you have any urgent questions, please call us at +1 (555) 123-4567</p>
          <p>Best regards,<br>The Hospenz Team</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // Don't fail the request if email fails
    }

    return res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully. We will get back to you soon.',
      leadId: lead.id,
    });
  } catch (error: any) {
    console.error('Error processing contact form:', error);
    return res.status(500).json({
      error: 'Failed to submit contact form',
      message: error.message || 'Internal server error',
    });
  }
});

export default router;
