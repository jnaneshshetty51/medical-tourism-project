'use client';

import { useState } from 'react';
import styles from './page.module.css';
import { submitEnquiry } from './actions';

export default function GetTreatmentPlan() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        // Step 1
        fullName: '',
        age: '',
        gender: '',
        country: '',
        email: '',
        whatsapp: '',
        city: '',

        // Step 2
        treatmentType: '',
        preferredDestination: '',
        travelTiming: '',
        packageType: 'treatment_only',

        // Step 3
        diagnosis: '',
        duration: '',
        existingConditions: [] as string[],
        previousTreatments: '',
        medications: '',
        allergies: '',

        // Step 4
        files: [] as File[], // Note: Files need special handling for server actions
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        setFormData(prev => {
            if (checked) {
                return { ...prev, existingConditions: [...prev.existingConditions, value] };
            } else {
                return { ...prev, existingConditions: prev.existingConditions.filter(c => c !== value) };
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step < 4) {
            setStep(step + 1);
            return;
        }

        setIsSubmitting(true);

        // Create FormData to send to server action
        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
            if (key === 'files') return; // Handle files separately if needed
            if (Array.isArray(value)) {
                data.append(key, JSON.stringify(value));
            } else {
                data.append(key, value as string);
            }
        });

        // Mock file upload for now

        try {
            await submitEnquiry(data);
            // Redirect or show success
            window.location.href = '/thank-you';
        } catch (error) {
            console.error(error);
            alert('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Get Your Free Treatment Plan</h1>
                <p className={styles.subtitle}>Complete the form below to receive a personalised estimate from top specialists.</p>
            </div>

            <div className={styles.stepIndicator}>
                <div className={`${styles.step} ${step >= 1 ? styles.stepActive : ''}`}>1. Personal</div>
                <div className={`${styles.step} ${step >= 2 ? styles.stepActive : ''}`}>2. Preferences</div>
                <div className={`${styles.step} ${step >= 3 ? styles.stepActive : ''}`}>3. Medical</div>
                <div className={`${styles.step} ${step >= 4 ? styles.stepActive : ''}`}>4. Reports</div>
            </div>

            <form className={styles.formCard} onSubmit={handleSubmit}>
                {step === 1 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Full Name *</label>
                            <input required name="fullName" value={formData.fullName} onChange={handleChange} className={styles.input} placeholder="e.g. John Doe" />
                        </div>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Age *</label>
                                <input required type="number" name="age" value={formData.age} onChange={handleChange} className={styles.input} placeholder="e.g. 45" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Gender *</label>
                                <select required name="gender" value={formData.gender} onChange={handleChange} className={styles.select}>
                                    <option value="">Select...</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Country of Residence *</label>
                                <input required name="country" value={formData.country} onChange={handleChange} className={styles.input} placeholder="e.g. USA" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>City (Optional)</label>
                                <input name="city" value={formData.city} onChange={handleChange} className={styles.input} />
                            </div>
                        </div>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Email *</label>
                                <input required type="email" name="email" value={formData.email} onChange={handleChange} className={styles.input} placeholder="john@example.com" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>WhatsApp Number *</label>
                                <input required type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} className={styles.input} placeholder="+1 234 567 8900" />
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Treatment Type *</label>
                            <select required name="treatmentType" value={formData.treatmentType} onChange={handleChange} className={styles.select}>
                                <option value="">Select Treatment...</option>
                                <option value="Cardiac Surgery">Cardiac Surgery</option>
                                <option value="Oncology">Oncology (Cancer)</option>
                                <option value="IVF">IVF & Fertility</option>
                                <option value="Cosmetic Surgery">Cosmetic Surgery</option>
                                <option value="Dental">Dental Care</option>
                                <option value="Ayurveda">Ayurveda & Wellness</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Preferred Destination</label>
                            <select name="preferredDestination" value={formData.preferredDestination} onChange={handleChange} className={styles.select}>
                                <option value="">I'm flexible / Suggest best city</option>
                                <option value="Bangalore">Bangalore</option>
                                <option value="Udupi">Udupi</option>
                                <option value="Mangalore">Mangalore</option>
                                <option value="Mysuru">Mysuru</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Tentative Travel Timing</label>
                            <input name="travelTiming" value={formData.travelTiming} onChange={handleChange} className={styles.input} placeholder="e.g. Next month" />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Package Preference</label>
                            <div className={styles.checkboxGroup}>
                                <label className={styles.checkboxLabel}>
                                    <input type="radio" name="packageType" value="treatment_only" checked={formData.packageType === 'treatment_only'} onChange={handleChange} />
                                    Treatment Only
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input type="radio" name="packageType" value="all_inclusive" checked={formData.packageType === 'all_inclusive'} onChange={handleChange} />
                                    Treatment + Travel + Stay (All Inclusive)
                                </label>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Current Diagnosis / Problem *</label>
                            <textarea required name="diagnosis" value={formData.diagnosis} onChange={handleChange} className={styles.textarea} placeholder="Describe your medical condition..." />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Duration of Problem *</label>
                            <input required name="duration" value={formData.duration} onChange={handleChange} className={styles.input} placeholder="e.g. 6 months" />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Existing Conditions</label>
                            <div className={styles.checkboxGroup}>
                                {['Diabetes', 'Hypertension', 'Heart Disease', 'Kidney Disease', 'None'].map(c => (
                                    <label key={c} className={styles.checkboxLabel}>
                                        <input type="checkbox" value={c} checked={formData.existingConditions.includes(c)} onChange={handleCheckboxChange} />
                                        {c}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Current Medications (Optional)</label>
                            <textarea name="medications" value={formData.medications} onChange={handleChange} className={styles.textarea} />
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Upload Reports (Optional)</label>
                            <div className={styles.fileUpload}>
                                <p>Click to upload PDF, JPG, PNG (Max 10MB)</p>
                                <input type="file" multiple style={{ display: 'none' }} />
                                {/* File input logic would go here */}
                            </div>
                        </div>

                        <div className={styles.formGroup} style={{ marginTop: '2rem' }}>
                            <label className={styles.checkboxLabel}>
                                <input type="checkbox" required />
                                I consent to sharing my medical details for treatment planning.
                            </label>
                            <label className={styles.checkboxLabel}>
                                <input type="checkbox" required />
                                I agree to the Terms & Privacy Policy.
                            </label>
                        </div>

                        <p style={{ fontSize: '0.85rem', color: 'var(--color-gray-500)', marginTop: '1rem' }}>
                            This platform coordinates medical opinions and logistics. Final clinical decisions are taken by qualified healthcare professionals at partner hospitals.
                        </p>
                    </div>
                )}

                <div className={styles.actions}>
                    {step > 1 ? (
                        <button type="button" onClick={() => setStep(step - 1)} className="btn" style={{ border: '1px solid var(--color-gray-300)' }}>
                            Back
                        </button>
                    ) : <div></div>}

                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        {step === 4 ? (isSubmitting ? 'Submitting...' : 'Submit Request') : 'Next Step'}
                    </button>
                </div>
            </form>
        </div>
    );
}
