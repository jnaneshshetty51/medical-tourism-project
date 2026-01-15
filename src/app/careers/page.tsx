import Link from 'next/link';
import { Briefcase, Mail, MapPin } from 'lucide-react';

export default function CareersPage() {
    return (
        <>
            <div className="section" style={{ background: 'var(--color-gray-50)', textAlign: 'center', padding: '6rem 0' }}>
                <div className="container">
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Join Our Team</h1>
                    <p style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto', color: 'var(--color-gray-500)', lineHeight: '1.6' }}>
                        Help us revolutionize medical tourism and make world-class healthcare accessible to everyone.
                    </p>
                </div>
            </div>

            <div className="container section">
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
                        <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Current Openings</h2>
                        <p style={{ color: 'var(--color-gray-500)' }}>
                            We are always looking for talented individuals to join our mission. 
                            If you don't see a role that fits, feel free to send us your resume.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '2rem' }}>
                        {/* Job Card 1 */}
                        <div style={{ 
                            padding: '2rem', 
                            border: '1px solid var(--color-gray-200)', 
                            borderRadius: 'var(--radius)',
                            transition: 'all 0.2s'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Medical Case Manager</h3>
                                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-gray-500)', fontSize: '0.9rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Briefcase size={16} /> Full-time</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={16} /> Bangalore, India</span>
                                    </div>
                                </div>
                                <span style={{ 
                                    background: 'var(--color-primary-light)', 
                                    color: 'var(--color-primary)', 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '999px',
                                    fontSize: '0.8rem',
                                    fontWeight: '500'
                                }}>
                                    Medical
                                </span>
                            </div>
                            <p style={{ color: 'var(--color-gray-600)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                                We are looking for an experienced medical professional to coordinate patient care, review medical reports, and liaise with partner hospitals.
                            </p>
                            <a href="mailto:careers@astraveda.io?subject=Application for Medical Case Manager" className="btn btn-secondary" style={{ display: 'inline-block' }}>
                                Apply Now
                            </a>
                        </div>

                        {/* Job Card 2 */}
                        <div style={{ 
                            padding: '2rem', 
                            border: '1px solid var(--color-gray-200)', 
                            borderRadius: 'var(--radius)',
                            transition: 'all 0.2s'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>International Patient Coordinator</h3>
                                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-gray-500)', fontSize: '0.9rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Briefcase size={16} /> Full-time</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={16} /> Remote / Hybrid</span>
                                    </div>
                                </div>
                                <span style={{ 
                                    background: 'var(--color-primary-light)', 
                                    color: 'var(--color-primary)', 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '999px',
                                    fontSize: '0.8rem',
                                    fontWeight: '500'
                                }}>
                                    Operations
                                </span>
                            </div>
                            <p style={{ color: 'var(--color-gray-600)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                                Guide international patients through their medical travel journey, assisting with logistics, visas, and accommodation.
                            </p>
                            <a href="mailto:careers@astraveda.io?subject=Application for Patient Coordinator" className="btn btn-secondary" style={{ display: 'inline-block' }}>
                                Apply Now
                            </a>
                        </div>
                    </div>

                    <div style={{ marginTop: '4rem', textAlign: 'center', padding: '3rem', background: 'var(--color-gray-50)', borderRadius: 'var(--radius)' }}>
                        <div style={{ color: 'var(--color-primary)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><Mail size={48} /></div>
                        <h3 style={{ marginBottom: '1rem' }}>Don't see the right role?</h3>
                        <p style={{ color: 'var(--color-gray-600)', marginBottom: '1.5rem' }}>
                            We are growing fast. Send your resume to our HR team and we'll keep you in mind for future opportunities.
                        </p>
                        <a href="mailto:careers@astraveda.io" style={{ color: 'var(--color-primary)', fontWeight: '500', textDecoration: 'underline' }}>
                            careers@astraveda.io
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}
