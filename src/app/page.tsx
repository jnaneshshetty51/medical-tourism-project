import Link from 'next/link';
import styles from './page.module.css';
import { ArrowRight, CheckCircle, Heart, MapPin, Calendar, Shield, Globe, Activity } from 'lucide-react';

export default function Home() {
    return (
        <>
            {/* Hero Section */}
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <h1 className={styles.heroTitle}>
                            World-class medical treatment in India, coordinated end-to-end for you.
                        </h1>
                        <p className={styles.heroSubtitle}>
                            Our medical team connects you with accredited hospitals in Karnataka and across India,
                            with transparent treatment plans and international patient support.
                        </p>
                        <div className={styles.heroButtons}>
                            <Link href="/get-treatment-plan" className="btn btn-secondary">
                                Get a Free Treatment Plan
                            </Link>
                            <Link href="/treatments" className="btn" style={{ color: 'white', border: '1px solid white' }}>
                                Explore Treatments
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose India */}
            <section className="section bg-gray-50">
                <div className="container">
                    <h2 className={styles.sectionTitle}>Why Choose India for Treatment</h2>
                    <div className={styles.cardGrid}>
                        <div className={styles.card}>
                            <div className={styles.cardIcon}><Activity /></div>
                            <h3 className={styles.cardTitle}>Significant Cost Advantage</h3>
                            <p className={styles.cardText}>Save up to 70-80% compared to US/UK prices without compromising on quality.</p>
                        </div>
                        <div className={styles.card}>
                            <div className={styles.cardIcon}><Shield /></div>
                            <h3 className={styles.cardTitle}>Accredited Hospitals</h3>
                            <p className={styles.cardText}>JCI and NABH accredited hospitals with state-of-the-art infrastructure.</p>
                        </div>
                        <div className={styles.card}>
                            <div className={styles.cardIcon}><Calendar /></div>
                            <h3 className={styles.cardTitle}>Zero Waiting Time</h3>
                            <p className={styles.cardText}>Immediate attention and surgery scheduling unlike long queues in other countries.</p>
                        </div>
                        <div className={styles.card}>
                            <div className={styles.cardIcon}><Globe /></div>
                            <h3 className={styles.cardTitle}>International Standards</h3>
                            <p className={styles.cardText}>English-speaking medical teams and international patient care protocols.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Core Specialties */}
            <section className="section">
                <div className="container">
                    <h2 className={styles.sectionTitle}>Our Core Specialties</h2>
                    <div className={styles.cardGrid}>
                        {[
                            { title: "Cardiac Surgery", desc: "Bypass, Valve Replacement, Pediatric Cardiac Care" },
                            { title: "Oncology (Cancer)", desc: "Chemotherapy, Radiation, Surgical Oncology, Immunotherapy" },
                            { title: "IVF & Fertility", desc: "High success rates, affordable cycles, donor programs" },
                            { title: "Cosmetic Surgery", desc: "Liposuction, Rhinoplasty, Tummy Tuck, Hair Transplant" },
                            { title: "Dental Care", desc: "Implants, Veneers, Full Mouth Rehabilitation" },
                            { title: "Ayurveda & Wellness", desc: "Detox, Rejuvenation, Chronic Disease Management" }
                        ].map((item, i) => (
                            <div key={i} className={styles.card}>
                                <div className={styles.cardIcon}><Heart /></div>
                                <h3 className={styles.cardTitle}>{item.title}</h3>
                                <p className={styles.cardText}>{item.desc}</p>
                                <Link href={`/treatments/${item.title.toLowerCase().replace(/ /g, '-')}`} className="text-primary" style={{ marginTop: '1rem', display: 'inline-block', fontWeight: 500 }}>
                                    Learn more &rarr;
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Destinations */}
            <section className="section bg-gray-50">
                <div className="container">
                    <h2 className={styles.sectionTitle}>Featured Destinations in Karnataka</h2>
                    <div className={styles.cardGrid}>
                        {[
                            { city: "Bangalore", strength: "IT Capital & Medical Hub", connect: "Direct intl. flights" },
                            { city: "Manipal / Udupi", strength: "University Medical Town", connect: "Near Mangalore Airport" },
                            { city: "Mangalore", strength: "Coastal Healthcare Hub", connect: "International Airport" },
                            { city: "Mysuru", strength: "Heritage & Wellness", connect: "Connected to Bangalore" }
                        ].map((city, i) => (
                            <div key={i} className={styles.card}>
                                <div className={styles.cardIcon}><MapPin /></div>
                                <h3 className={styles.cardTitle}>{city.city}</h3>
                                <p className={styles.cardText}><strong>Medical Strength:</strong> {city.strength}</p>
                                <p className={styles.cardText}><strong>Travel:</strong> {city.connect}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="section">
                <div className="container">
                    <h2 className={styles.sectionTitle}>How It Works</h2>
                    <div className={styles.stepList}>
                        <div className={styles.stepItem}>
                            <h3 className={styles.cardTitle}>Submit Case</h3>
                            <p className={styles.cardText}>Share your reports and preferences.</p>
                        </div>
                        <div className={styles.stepItem}>
                            <h3 className={styles.cardTitle}>Get Plan</h3>
                            <p className={styles.cardText}>Receive personalised treatment estimate.</p>
                        </div>
                        <div className={styles.stepItem}>
                            <h3 className={styles.cardTitle}>Travel</h3>
                            <p className={styles.cardText}>We assist with visa and logistics.</p>
                        </div>
                        <div className={styles.stepItem}>
                            <h3 className={styles.cardTitle}>Treatment</h3>
                            <p className={styles.cardText}>Admission and care at top hospital.</p>
                        </div>
                        <div className={styles.stepItem}>
                            <h3 className={styles.cardTitle}>Recovery</h3>
                            <p className={styles.cardText}>Post-op care and safe return home.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className={styles.ctaBand}>
                <div className="container">
                    <h2>Ready to discuss your case?</h2>
                    <p>Get a free, no-obligation treatment plan from top specialists.</p>
                    <Link href="/get-treatment-plan" className="btn btn-secondary" style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}>
                        Get a Free Treatment Plan
                    </Link>
                </div>
            </section>
        </>
    );
}
