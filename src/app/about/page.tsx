import Link from 'next/link';
import { Shield, Users, Globe } from 'lucide-react';

export default function AboutPage() {
    return (
        <>
            <div className="section" style={{ background: 'var(--color-gray-50)', textAlign: 'center', padding: '6rem 0' }}>
                <div className="container">
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>About AstraVeda Global Care</h1>
                    <p style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto', color: 'var(--color-gray-500)', lineHeight: '1.6' }}>
                        We are a dedicated team of medical facilitators connecting international patients with India's finest healthcare providers.
                        Our mission is to make world-class medical treatment accessible, affordable, and transparent.
                    </p>
                </div>
            </div>

            <div className="container section">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Our Story</h2>
                        <p style={{ marginBottom: '1.5rem', lineHeight: '1.8', color: 'var(--color-gray-800)' }}>
                            Founded in 2023, AstraVeda Global Care emerged from a simple observation: while India offers some of the world's best medical care,
                            navigating the system from abroad can be overwhelming.
                        </p>
                        <p style={{ marginBottom: '1.5rem', lineHeight: '1.8', color: 'var(--color-gray-800)' }}>
                            We set out to build a platform that bridges this gap—handling everything from initial consultations to travel logistics,
                            so patients can focus entirely on their recovery.
                        </p>
                        <p style={{ lineHeight: '1.8', color: 'var(--color-gray-800)' }}>
                            Today, we partner with over 50+ JCI and NABH accredited hospitals across Karnataka and India, serving patients from over 20 countries.
                        </p>
                    </div>
                    <div style={{ height: '400px', background: 'var(--color-gray-200)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gray-500)' }}>
                        Team / Office Image
                    </div>
                </div>
            </div>

            <div className="section">
                <div className="container">
                    <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '3rem', color: 'var(--color-primary)' }}>Our Core Values</h2>
                    <div className="grid grid-cols-3">
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><Shield size={48} /></div>
                            <h3 style={{ marginBottom: '1rem' }}>Transparency</h3>
                            <p style={{ color: 'var(--color-gray-500)' }}>Clear pricing, no hidden costs, and honest treatment plans.</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><Users size={48} /></div>
                            <h3 style={{ marginBottom: '1rem' }}>Patient First</h3>
                            <p style={{ color: 'var(--color-gray-500)' }}>Every decision we make is prioritized for patient safety and comfort.</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><Globe size={48} /></div>
                            <h3 style={{ marginBottom: '1rem' }}>Excellence</h3>
                            <p style={{ color: 'var(--color-gray-500)' }}>We only partner with accredited hospitals and board-certified specialists.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="section" style={{ background: 'var(--color-primary)', color: 'white', textAlign: 'center' }}>
                <div className="container">
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Ready to plan your treatment?</h2>
                    <Link href="/get-treatment-plan" className="btn btn-secondary" style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}>
                        Get a Free Treatment Plan
                    </Link>
                </div>
            </div>
        </>
    );
}
