import Link from 'next/link';
import { CheckCircle2, Mail, MessageCircle, Calendar, FileText } from 'lucide-react';
import WhatsAppChatWidget from '@/components/patient/WhatsAppChatWidget';

export default function ThankYou() {
    const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/[^0-9]/g, '');
    const whatsappMessage = encodeURIComponent(
        'Hello! I just submitted a treatment plan request. I would like to know more about the next steps.'
    );
    const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;

    const hasWhatsApp = /^[1-9]\d{6,14}$/.test(whatsappNumber) && whatsappNumber !== '1234567890';

    return (
        <div className="container" style={{ padding: '6rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem', color: 'var(--color-primary)' }}>
                    <CheckCircle2 size={80} />
                </div>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>
                    Request Submitted Successfully!
                </h1>
                <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-600)', maxWidth: '600px', margin: '0 auto 3rem', lineHeight: '1.8' }}>
                    Thank you for trusting AstraVeda Global Care. Our medical team will review your details and contact you within 24–48 hours with a personalised treatment plan.
                </p>
            </div>

            {/* What Happens Next Section */}
            <div style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius-lg)', padding: '2rem', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--color-gray-900)' }}>
                    What Happens Next?
                </h2>
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ 
                            width: '40px', 
                            height: '40px', 
                            borderRadius: '50%', 
                            background: 'var(--color-primary-light)', 
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            fontWeight: 'bold'
                        }}>
                            1
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-gray-900)' }}>
                                Medical Review
                            </h3>
                            <p style={{ color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                Our medical team will review your case details and medical reports to understand your condition.
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ 
                            width: '40px', 
                            height: '40px', 
                            borderRadius: '50%', 
                            background: 'var(--color-primary-light)', 
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            fontWeight: 'bold'
                        }}>
                            2
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-gray-900)' }}>
                                Treatment Plan Preparation
                            </h3>
                            <p style={{ color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                We'll prepare a personalized treatment plan with cost estimates from multiple hospitals.
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ 
                            width: '40px', 
                            height: '40px', 
                            borderRadius: '50%', 
                            background: 'var(--color-primary-light)', 
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            fontWeight: 'bold'
                        }}>
                            3
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-gray-900)' }}>
                                You'll Receive Your Plan
                            </h3>
                            <p style={{ color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                You'll receive an email within 24-48 hours with your treatment options and next steps.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <Link 
                    href="/login" 
                    className="btn btn-primary"
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '0.5rem',
                        textDecoration: 'none'
                    }}
                >
                    <Mail size={20} />
                    Access Your Patient Portal
                </Link>
                <a 
                    href={hasWhatsApp ? whatsappUrl : '/contact'}
                    target={hasWhatsApp ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '0.5rem',
                        textDecoration: 'none',
                        background: 'linear-gradient(135deg, #25D366, #128C7E)',
                        color: 'white',
                        border: 'none'
                    }}
                >
                    <MessageCircle size={20} />
                    {hasWhatsApp ? 'Chat with us on WhatsApp' : 'Contact our team'}
                </a>
            </div>

            {/* Additional Information */}
            <div style={{ 
                background: 'var(--color-gray-50)', 
                border: '1px solid var(--color-gray-200)', 
                borderRadius: 'var(--radius)', 
                padding: '1.5rem',
                marginBottom: '2rem'
            }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                    Need Immediate Assistance?
                </h3>
                <p style={{ color: 'var(--color-gray-600)', marginBottom: '1rem', lineHeight: '1.6' }}>
                    If you have urgent questions or need to speak with someone right away, use the contact options below. Our team is available to help you.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-700)' }}>
                        <MessageCircle size={18} />
                        {hasWhatsApp ? <span>WhatsApp: {whatsappNumber}</span> : <Link href="/contact">Contact our team</Link>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-700)' }}>
                        <Mail size={18} />
                        <span>Email: support@astraveda.io</span>
                    </div>
                </div>
            </div>

            {/* Helpful Links */}
            <div style={{ textAlign: 'center', paddingTop: '2rem', borderTop: '1px solid var(--color-gray-200)' }}>
                <p style={{ color: 'var(--color-gray-600)', marginBottom: '1rem' }}>You might also find these helpful:</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/treatments" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
                        Browse Treatments
                    </Link>
                    <Link href="/hospitals" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
                        View Hospitals
                    </Link>
                    <Link href="/faq" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
                        FAQ
                    </Link>
                    <Link href="/" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
                        Back to Home
                    </Link>
                </div>
            </div>

            {/* WhatsApp Chat Widget */}
            {hasWhatsApp && <WhatsAppChatWidget />}
        </div>
    );
}
