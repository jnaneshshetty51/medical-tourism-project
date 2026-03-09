/**
 * Centralized email templates for AstraVeda Global Care
 * All functions return { subject, html } ready for sendEmail()
 */

export interface EmailTemplate {
    subject: string;
    html: string;
}

const brandColor = '#0ea5e9';
const brandName = 'AstraVeda Global Care';

function baseLayout(title: string, content: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
  body { margin: 0; padding: 0; background: #f4f6f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  .wrapper { max-width: 600px; margin: 32px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
  .header { background: ${brandColor}; padding: 28px 32px; text-align: center; }
  .header h1 { margin: 0; color: #fff; font-size: 22px; font-weight: 700; letter-spacing: -.3px; }
  .body { padding: 32px; color: #374151; font-size: 15px; line-height: 1.6; }
  .body h2 { margin-top: 0; color: #111827; font-size: 20px; }
  .btn { display: inline-block; margin: 20px 0; padding: 12px 28px; background: ${brandColor}; color: #fff !important; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; }
  .divider { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
  .info-box { background: #f0f9ff; border-left: 4px solid ${brandColor}; padding: 16px 20px; border-radius: 0 8px 8px 0; margin: 20px 0; }
  .info-box p { margin: 4px 0; }
  .footer { background: #f9fafb; padding: 20px 32px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; }
  .footer a { color: ${brandColor}; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">
  <div class="header"><h1>${brandName}</h1></div>
  <div class="body">${content}</div>
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} ${brandName}. All rights reserved.</p>
    <p><a href="#">Unsubscribe</a> &middot; <a href="#">Privacy Policy</a> &middot; <a href="#">Contact Us</a></p>
  </div>
</div>
</body>
</html>`;
}

// ─── Welcome ────────────────────────────────────────────────────────────────
export function welcomeEmail(params: {
    name: string;
    role: string;
    loginUrl: string;
}): EmailTemplate {
    const roleLabel = params.role === 'PATIENT' ? 'patient' : params.role === 'DOCTOR' ? 'doctor' : 'hospital partner';
    const content = `
<h2>Welcome to ${brandName}, ${params.name}!</h2>
<p>We're thrilled to have you join our platform as a <strong>${roleLabel}</strong>. Your account has been created successfully.</p>
<p>With ${brandName} you can:</p>
<ul>
  <li>Access world-class medical treatments abroad</li>
  <li>Get instant quotes from top-ranked hospitals</li>
  <li>Coordinate travel, accommodation, and aftercare — all in one place</li>
</ul>
<p style="text-align:center"><a href="${params.loginUrl}" class="btn">Get Started</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">If you did not create this account, please ignore this email or contact our support team immediately.</p>`;

    return {
        subject: `Welcome to ${brandName}!`,
        html: baseLayout(`Welcome to ${brandName}`, content),
    };
}

// ─── Password Reset ──────────────────────────────────────────────────────────
export function passwordResetEmail(params: {
    name: string;
    resetUrl: string;
    expiresInMinutes?: number;
}): EmailTemplate {
    const expiry = params.expiresInMinutes ?? 60;
    const content = `
<h2>Reset Your Password</h2>
<p>Hi ${params.name},</p>
<p>We received a request to reset the password for your ${brandName} account. Click the button below to choose a new password:</p>
<p style="text-align:center"><a href="${params.resetUrl}" class="btn">Reset Password</a></p>
<div class="info-box">
  <p><strong>⏱ This link expires in ${expiry} minutes.</strong></p>
  <p>If you didn't request a password reset, you can safely ignore this email — your password will not change.</p>
</div>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">For security, this link can only be used once. If you need a new link, visit the login page and click "Forgot Password" again.</p>`;

    return {
        subject: 'Reset your password — AstraVeda Global Care',
        html: baseLayout('Password Reset', content),
    };
}

// ─── Case Status Update ──────────────────────────────────────────────────────
export function caseStatusEmail(params: {
    patientName: string;
    caseId: string;
    caseName: string;
    newStatus: string;
    message?: string;
    dashboardUrl: string;
}): EmailTemplate {
    const statusMap: Record<string, { label: string; color: string }> = {
        PENDING: { label: 'Pending Review', color: '#f59e0b' },
        UNDER_REVIEW: { label: 'Under Review', color: '#3b82f6' },
        QUOTE_SENT: { label: 'Quote Sent', color: '#8b5cf6' },
        APPROVED: { label: 'Approved', color: '#10b981' },
        IN_PROGRESS: { label: 'In Progress', color: '#0ea5e9' },
        COMPLETED: { label: 'Completed', color: '#10b981' },
        CANCELLED: { label: 'Cancelled', color: '#ef4444' },
    };
    const status = statusMap[params.newStatus] ?? { label: params.newStatus, color: '#6b7280' };
    const content = `
<h2>Case Status Updated</h2>
<p>Hi ${params.patientName},</p>
<p>Your medical case has been updated:</p>
<div class="info-box">
  <p><strong>Case:</strong> ${params.caseName} (#${params.caseId.slice(-8).toUpperCase()})</p>
  <p><strong>New Status:</strong> <span style="color:${status.color};font-weight:700">${status.label}</span></p>
  ${params.message ? `<p><strong>Note:</strong> ${params.message}</p>` : ''}
</div>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">View Case Details</a></p>`;

    return {
        subject: `Your case status changed to "${status.label}" — AstraVeda`,
        html: baseLayout('Case Status Update', content),
    };
}

// ─── Quote Sent ───────────────────────────────────────────────────────────────
export function quoteSentEmail(params: {
    patientName: string;
    hospitalName: string;
    treatmentType: string;
    totalAmount: number;
    currency: string;
    validUntil: string;
    quoteUrl: string;
}): EmailTemplate {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: params.currency,
    }).format(params.totalAmount);

    const content = `
<h2>You Have a New Quote!</h2>
<p>Hi ${params.patientName},</p>
<p><strong>${params.hospitalName}</strong> has sent you a quote for your treatment:</p>
<div class="info-box">
  <p><strong>Treatment:</strong> ${params.treatmentType}</p>
  <p><strong>Total Estimate:</strong> <span style="font-size:18px;color:#0ea5e9;font-weight:700">${formatted}</span></p>
  <p><strong>Valid Until:</strong> ${params.validUntil}</p>
</div>
<p>The quote includes a detailed breakdown of all medical procedures, hospital stay, and associated costs. Review it carefully and feel free to ask us any questions.</p>
<p style="text-align:center"><a href="${params.quoteUrl}" class="btn">Review Quote</a></p>`;

    return {
        subject: `New treatment quote from ${params.hospitalName} — ${formatted}`,
        html: baseLayout('New Quote Received', content),
    };
}

// ─── Appointment Confirmation ─────────────────────────────────────────────────
export function appointmentConfirmationEmail(params: {
    patientName: string;
    doctorName: string;
    hospitalName: string;
    appointmentDate: string;
    appointmentTime: string;
    type: string;
    location?: string;
    videoLink?: string;
    calendarUrl: string;
}): EmailTemplate {
    const isVideo = params.type === 'VIDEO_CONSULTATION' || !!params.videoLink;
    const content = `
<h2>Appointment Confirmed</h2>
<p>Hi ${params.patientName},</p>
<p>Your appointment has been confirmed. Here are the details:</p>
<div class="info-box">
  <p><strong>Doctor:</strong> ${params.doctorName}</p>
  <p><strong>Hospital:</strong> ${params.hospitalName}</p>
  <p><strong>Date:</strong> ${params.appointmentDate}</p>
  <p><strong>Time:</strong> ${params.appointmentTime}</p>
  <p><strong>Type:</strong> ${isVideo ? 'Video Consultation' : 'In-Person'}</p>
  ${params.location ? `<p><strong>Location:</strong> ${params.location}</p>` : ''}
  ${params.videoLink ? `<p><strong>Video Link:</strong> <a href="${params.videoLink}">${params.videoLink}</a></p>` : ''}
</div>
<p>Add this appointment to your calendar:</p>
<p style="text-align:center"><a href="${params.calendarUrl}" class="btn">Add to Calendar</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">Need to reschedule? Please contact us at least 24 hours before your appointment.</p>`;

    return {
        subject: `Appointment confirmed with Dr. ${params.doctorName} — ${params.appointmentDate}`,
        html: baseLayout('Appointment Confirmed', content),
    };
}

// ─── 2FA Setup ────────────────────────────────────────────────────────────────
export function twoFASetupEmail(params: {
    name: string;
    action: 'ENABLED' | 'DISABLED';
    backupCodesCount?: number;
}): EmailTemplate {
    const isEnabled = params.action === 'ENABLED';
    const content = isEnabled
        ? `
<h2>Two-Factor Authentication Enabled</h2>
<p>Hi ${params.name},</p>
<p>Two-factor authentication (2FA) has been successfully <strong style="color:#10b981">enabled</strong> on your account. Your account is now more secure.</p>
${params.backupCodesCount ? `
<div class="info-box">
  <p><strong>${params.backupCodesCount} backup codes</strong> were generated for your account. Store them in a safe place — each code can only be used once if you lose access to your authenticator app.</p>
</div>` : ''}
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">If you did not make this change, please contact support immediately and change your password.</p>`
        : `
<h2>Two-Factor Authentication Disabled</h2>
<p>Hi ${params.name},</p>
<p>Two-factor authentication has been <strong style="color:#ef4444">disabled</strong> on your account. Your account is less secure without it.</p>
<p>We recommend re-enabling 2FA from your account security settings.</p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">If you did not make this change, your account may be compromised. Please change your password immediately.</p>`;

    return {
        subject: `2FA ${isEnabled ? 'enabled' : 'disabled'} on your AstraVeda account`,
        html: baseLayout('Two-Factor Authentication', content),
    };
}

// ─── Testimonial Status ───────────────────────────────────────────────────────
export function testimonialStatusEmail(params: {
    patientName: string;
    action: 'APPROVED' | 'REJECTED';
    reason?: string;
    dashboardUrl: string;
}): EmailTemplate {
    const isApproved = params.action === 'APPROVED';
    const content = isApproved
        ? `
<h2>Your Testimonial Has Been Published!</h2>
<p>Hi ${params.patientName},</p>
<p>Great news! Your testimonial has been reviewed and <strong style="color:#10b981">approved</strong> by our team. It is now live on our platform to help other patients in their medical journey.</p>
<p>Thank you for sharing your experience — your story matters and can make a real difference.</p>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">View Your Story</a></p>`
        : `
<h2>Testimonial Review Update</h2>
<p>Hi ${params.patientName},</p>
<p>Thank you for submitting your testimonial. After careful review, we were unable to publish it at this time.</p>
${params.reason ? `
<div class="info-box">
  <p><strong>Reason:</strong> ${params.reason}</p>
</div>` : ''}
<p>You are welcome to revise and resubmit your testimonial from your dashboard.</p>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">Go to Dashboard</a></p>`;

    return {
        subject: `Your testimonial has been ${isApproved ? 'published' : 'reviewed'} — AstraVeda`,
        html: baseLayout('Testimonial Update', content),
    };
}

// ─── Appointment Request ──────────────────────────────────────────────────────
export function appointmentRequestEmail(params: {
    patientName: string;
    appointmentTitle: string;
    appointmentDate: string;
    appointmentTime: string;
    type: string;
    description?: string;
    dashboardUrl: string;
}): EmailTemplate {
    const typeLabel = params.type === 'VIDEO_CONSULTATION' ? 'Video Consultation' : 'In-Person Appointment';
    const content = `
<h2>Appointment Request Received</h2>
<p>Hi ${params.patientName},</p>
<p>We have received your appointment request. Our team will confirm it shortly.</p>
<div class="info-box">
  <p><strong>Title:</strong> ${params.appointmentTitle}</p>
  <p><strong>Type:</strong> ${typeLabel}</p>
  <p><strong>Requested Date:</strong> ${params.appointmentDate}</p>
  <p><strong>Requested Time:</strong> ${params.appointmentTime}</p>
  ${params.description ? `<p><strong>Notes:</strong> ${params.description}</p>` : ''}
</div>
<p>You will receive a confirmation email once your appointment is approved. In the meantime, you can view the status in your dashboard.</p>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">View Dashboard</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">Need to make changes? Contact our support team as soon as possible.</p>`;

    return {
        subject: `Appointment request received — ${params.appointmentDate}`,
        html: baseLayout('Appointment Request', content),
    };
}

// ─── Appointment Cancellation ─────────────────────────────────────────────────
export function appointmentCancellationEmail(params: {
    patientName: string;
    appointmentTitle: string;
    appointmentDate: string;
    appointmentTime: string;
    reason?: string;
    dashboardUrl: string;
    cancelledByStaff?: boolean;
}): EmailTemplate {
    const content = `
<h2>Appointment Cancelled</h2>
<p>Hi ${params.patientName},</p>
<p>${params.cancelledByStaff ? 'We regret to inform you that your appointment has been cancelled by our team.' : 'Your appointment cancellation has been processed.'}</p>
<div class="info-box" style="background:#fff1f2;border-left-color:#ef4444">
  <p><strong>Cancelled Appointment:</strong> ${params.appointmentTitle}</p>
  <p><strong>Was Scheduled For:</strong> ${params.appointmentDate} at ${params.appointmentTime}</p>
  ${params.reason ? `<p><strong>Reason:</strong> ${params.reason}</p>` : ''}
</div>
<p>You can schedule a new appointment at your convenience from your patient dashboard.</p>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">Book New Appointment</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">If you have questions about this cancellation, please contact our support team.</p>`;

    return {
        subject: `Appointment cancelled — ${params.appointmentTitle}`,
        html: baseLayout('Appointment Cancelled', content),
    };
}

// ─── Appointment Reschedule ───────────────────────────────────────────────────
export function appointmentRescheduleEmail(params: {
    patientName: string;
    appointmentTitle: string;
    oldDate: string;
    oldTime: string;
    newDate: string;
    newTime: string;
    type: string;
    videoLink?: string;
    dashboardUrl: string;
}): EmailTemplate {
    const isVideo = params.type === 'VIDEO_CONSULTATION' || !!params.videoLink;
    const content = `
<h2>Appointment Rescheduled</h2>
<p>Hi ${params.patientName},</p>
<p>Your appointment has been successfully rescheduled. Here are the updated details:</p>
<div class="info-box">
  <p><strong>Appointment:</strong> ${params.appointmentTitle}</p>
  <p style="color:#6b7280;text-decoration:line-through"><strong>Previous:</strong> ${params.oldDate} at ${params.oldTime}</p>
  <p><strong>New Date:</strong> ${params.newDate}</p>
  <p><strong>New Time:</strong> ${params.newTime}</p>
  <p><strong>Type:</strong> ${isVideo ? 'Video Consultation' : 'In-Person'}</p>
  ${params.videoLink ? `<p><strong>Video Link:</strong> <a href="${params.videoLink}">${params.videoLink}</a></p>` : ''}
</div>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">View Appointment</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">Please note this change in your calendar. Need to reschedule again? Contact us at least 24 hours in advance.</p>`;

    return {
        subject: `Appointment rescheduled to ${params.newDate} — AstraVeda`,
        html: baseLayout('Appointment Rescheduled', content),
    };
}

// ─── Quote Accepted ───────────────────────────────────────────────────────────
export function quoteAcceptedEmail(params: {
    patientName: string;
    hospitalName: string;
    treatmentType: string;
    totalAmount: number;
    currency: string;
    caseId: string;
    dashboardUrl: string;
}): EmailTemplate {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: params.currency,
    }).format(params.totalAmount);

    const content = `
<h2>Quote Accepted — Treatment Confirmed!</h2>
<p>Hi ${params.patientName},</p>
<p>Congratulations! You have accepted the treatment quote from <strong>${params.hospitalName}</strong>. Our team will now begin coordinating your treatment journey.</p>
<div class="info-box">
  <p><strong>Treatment:</strong> ${params.treatmentType}</p>
  <p><strong>Hospital:</strong> ${params.hospitalName}</p>
  <p><strong>Accepted Amount:</strong> <span style="font-size:18px;color:#10b981;font-weight:700">${formatted}</span></p>
  <p><strong>Case Reference:</strong> #${params.caseId.slice(-8).toUpperCase()}</p>
</div>
<p><strong>What happens next?</strong></p>
<ul>
  <li>Your dedicated coordinator will reach out within 24 hours</li>
  <li>Travel and accommodation options will be arranged</li>
  <li>A detailed treatment timeline will be shared with you</li>
</ul>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">View Your Case</a></p>`;

    return {
        subject: `Quote accepted — Your treatment journey begins!`,
        html: baseLayout('Quote Accepted', content),
    };
}

// ─── Travel Coordination Initiated ───────────────────────────────────────────
export function travelCoordinationEmail(params: {
    patientName: string;
    coordinatorName: string;
    treatmentType: string;
    hospitalName: string;
    dashboardUrl: string;
}): EmailTemplate {
    const content = `
<h2>Travel Coordination Has Begun</h2>
<p>Hi ${params.patientName},</p>
<p>We are excited to start planning your medical travel journey! Your dedicated coordinator <strong>${params.coordinatorName}</strong> is now working on your travel arrangements.</p>
<div class="info-box">
  <p><strong>Treatment:</strong> ${params.treatmentType}</p>
  <p><strong>Hospital:</strong> ${params.hospitalName}</p>
  <p><strong>Your Coordinator:</strong> ${params.coordinatorName}</p>
</div>
<p><strong>We will help you with:</strong></p>
<ul>
  <li>Flight and accommodation recommendations</li>
  <li>Visa and medical documentation guidance</li>
  <li>Airport pick-up and local transport</li>
  <li>Pre-treatment consultations and scheduling</li>
</ul>
<p>Your coordinator will be in touch shortly. You can also reach them through the messaging feature on your dashboard.</p>
<p style="text-align:center"><a href="${params.dashboardUrl}" class="btn">Open Your Dashboard</a></p>`;

    return {
        subject: `Your travel coordination has started — AstraVeda`,
        html: baseLayout('Travel Coordination', content),
    };
}

// ─── Team Invite ──────────────────────────────────────────────────────────────
export function teamInviteEmail(params: {
    inviteeName: string;
    hospitalName: string;
    roleLabel: string;
    inviteLink: string;
    customMessage?: string;
    expiryDays?: number;
}): EmailTemplate {
    const expiry = params.expiryDays ?? 7;
    const content = `
<h2>You're Invited to Join ${params.hospitalName}</h2>
<p>Hi ${params.inviteeName},</p>
<p>You have been invited to join the team at <strong>${params.hospitalName}</strong> as a <strong>${params.roleLabel}</strong> on the AstraVeda platform.</p>
${params.customMessage ? `
<div class="info-box" style="background:#fef9c3;border-left-color:#f59e0b">
  <p><strong>Message from the team:</strong></p>
  <p>${params.customMessage.replace(/\n/g, '<br>')}</p>
</div>` : ''}
<div class="info-box">
  <p><strong>What's next?</strong></p>
  <ol style="margin:8px 0;padding-left:20px">
    <li>Click the button below to accept the invitation</li>
    <li>Create your account or sign in if you already have one</li>
    <li>Start collaborating with your team</li>
  </ol>
</div>
<p style="text-align:center"><a href="${params.inviteLink}" class="btn">Accept Invitation</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">This invitation expires in ${expiry} days. If you didn't expect this, you can safely ignore this email.</p>
<p style="font-size:12px;color:#9ca3af;word-break:break-all">Or copy this link: ${params.inviteLink}</p>`;

    return {
        subject: `Invitation to join ${params.hospitalName} on AstraVeda`,
        html: baseLayout('Team Invitation', content),
    };
}

// ─── Payment Reminder ─────────────────────────────────────────────────────────
export function paymentReminderEmail(params: {
    patientName: string;
    amount: number;
    currency: string;
    description: string;
    paymentId: string;
    daysPending: number;
    paymentUrl: string;
    urgent?: boolean;
}): EmailTemplate {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: params.currency,
    }).format(params.amount);

    const isUrgent = params.urgent ?? params.daysPending >= 7;
    const content = `
<h2 style="color:${isUrgent ? '#dc2626' : '#111827'}">${isUrgent ? '⚠️ Urgent: ' : ''}Payment Reminder</h2>
<p>Hi ${params.patientName},</p>
<p>${isUrgent
    ? 'This is an urgent reminder that a payment for your treatment is overdue. Please complete it as soon as possible to avoid delays.'
    : 'This is a friendly reminder that you have a pending payment for your treatment.'}</p>
<div class="info-box" style="${isUrgent ? 'background:#fff1f2;border-left-color:#ef4444' : ''}">
  <p><strong>Amount Due:</strong> <span style="font-size:20px;font-weight:700;color:${isUrgent ? '#dc2626' : '#0ea5e9'}">${formatted}</span></p>
  <p><strong>Description:</strong> ${params.description}</p>
  <p><strong>Payment Ref:</strong> #${params.paymentId.slice(0, 8).toUpperCase()}</p>
  <p><strong>Pending For:</strong> ${params.daysPending} day${params.daysPending !== 1 ? 's' : ''}</p>
</div>
<p style="text-align:center"><a href="${params.paymentUrl}" class="btn" style="${isUrgent ? 'background:#dc2626' : ''}">Pay Now</a></p>
<hr class="divider" />
<p style="font-size:13px;color:#6b7280">If you have already made this payment, please ignore this reminder — your account will be updated once the payment is processed. For assistance, contact our support team.</p>`;

    return {
        subject: `${isUrgent ? 'Urgent: ' : ''}Payment reminder — ${formatted} pending`,
        html: baseLayout('Payment Reminder', content),
    };
}
