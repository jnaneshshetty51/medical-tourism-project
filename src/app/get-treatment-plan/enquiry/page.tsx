'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Upload, X, FileText, CheckCircle2, AlertCircle, MapPin, Stethoscope, Globe } from 'lucide-react';
import { submitEnquiry } from '../actions';
import { saveToSession, restoreFromSession, clearSession } from '@/lib/autosave';
import styles from './enquiry.module.css';

interface UploadedFile {
    file: File;
    preview?: string;
    progress?: number;
    status?: 'uploading' | 'success' | 'error';
}

export default function MedicalEnquiryPage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const STORAGE_KEY = 'medical-enquiry-draft';

    // Form state
    const [formData, setFormData] = useState({
        fullName: session?.user?.name || '',
        email: session?.user?.email || '',
        whatsapp: '',
        age: '',
        gender: '',
        country: '',
        city: '',
        treatmentType: '',
        preferredDestination: '',
        travelTiming: '',
        packageType: '',
        diagnosis: '',
        duration: '',
        existingConditions: '',
        medications: '',
        allergies: '',
    });

    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

    // Restore saved form data on mount
    useEffect(() => {
        const saved = restoreFromSession<typeof formData & { uploadedFiles: any[] }>(STORAGE_KEY);
        if (saved) {
            const { uploadedFiles: savedFiles, ...savedFormData } = saved;
            setFormData(savedFormData);
            // Note: File objects can't be restored from sessionStorage, so we skip them
        }
    }, []);

    // Autosave form data
    useEffect(() => {
        if (formData.fullName || formData.email || formData.treatmentType) {
            saveToSession(STORAGE_KEY, {
                ...formData,
                uploadedFiles: [], // Can't save File objects
            });
        }
    }, [formData]);

    // Warn before leaving
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (formData.treatmentType || formData.diagnosis || uploadedFiles.length > 0) {
                e.preventDefault();
                e.returnValue = 'You have unsaved form data. Are you sure you want to leave?';
                return e.returnValue;
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [formData, uploadedFiles]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const addFiles = (files: File[]) => {
        const valid = files.filter(file => /\.(pdf|docx?|jpe?g|png|dcm)$/i.test(file.name) && file.size <= 10 * 1024 * 1024);
        setError(valid.length === files.length ? null : 'Choose a supported report format of 10 MB or less.');
        setUploadedFiles(previous => [...previous, ...valid.map(file => ({ file }))]);
    };

    const removeFile = (index: number) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            // Create FormData
            const formDataToSubmit = new FormData();

            // Add all form fields
            Object.entries(formData).forEach(([key, value]) => {
                if (value) {
                    formDataToSubmit.append(key, value);
                }
            });

            // Add files
            uploadedFiles.forEach((uploadedFile) => {
                formDataToSubmit.append('files', uploadedFile.file);
            });

            // Submit enquiry
            const result = await submitEnquiry(formDataToSubmit);

            if (result.success) {
                // Clear draft
                clearSession(STORAGE_KEY);
                setSuccess(true);
                
                // Redirect to success page or dashboard
                setTimeout(() => {
                    router.push(session?.user ? `/patient/cases/${result.caseId}` : '/thank-you');
                }, 2000);
            } else {
                setError(result.validationErrors?.map(issue => issue.message).join(' ') || result.error || 'Failed to submit enquiry. Please try again.');
            }
        } catch (err) {
            console.error('Error submitting enquiry:', err);
            setError('An unexpected error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className={styles.container}>
                <div className={styles.successCard}>
                    <CheckCircle2 size={64} className={styles.successIcon} />
                    <h1>Request Submitted Successfully!</h1>
                    <p>Your medical request has been received. Our team will review it and get back to you within 24-48 hours.</p>
                    <p>Opening your confirmation...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Submit Medical Request</h1>
                <p className={styles.subtitle}>
                    Use this form for planned care. For a medical emergency, contact your local emergency services now.
                </p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* Personal Information */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        <Stethoscope size={20} />
                        Personal Information
                    </h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label htmlFor="fullName">Full Name *</label>
                            <input
                                type="text"
                                id="fullName"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleInputChange}
                                required
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="email">Email Address *</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                                placeholder="your.email@example.com"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="whatsapp">WhatsApp Number *</label>
                            <input
                                type="tel"
                                id="whatsapp"
                                name="whatsapp"
                                value={formData.whatsapp}
                                onChange={handleInputChange}
                                required
                                placeholder="+1234567890"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="age">Age</label>
                            <input
                                type="number"
                                id="age"
                                name="age"
                                value={formData.age}
                                onChange={handleInputChange}
                                min="1"
                                max="120"
                                placeholder="Your age"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="gender">Gender</label>
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleInputChange}
                            >
                                <option value="">Select gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                                <option value="prefer-not-to-say">Prefer not to say</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="country">Country *</label>
                            <input
                                type="text"
                                id="country"
                                name="country"
                                value={formData.country}
                                onChange={handleInputChange}
                                required
                                placeholder="Your country"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="city">City</label>
                            <input
                                type="text"
                                id="city"
                                name="city"
                                value={formData.city}
                                onChange={handleInputChange}
                                placeholder="Your city"
                            />
                        </div>
                    </div>
                </section>

                {/* Treatment Information */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        <Stethoscope size={20} />
                        Treatment Information
                    </h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label htmlFor="treatmentType">Treatment Type *</label>
                            <input
                                type="text"
                                id="treatmentType"
                                name="treatmentType"
                                value={formData.treatmentType}
                                onChange={handleInputChange}
                                required
                                placeholder="e.g., Knee Replacement, Heart Surgery, Cancer Treatment"
                            />
                            <small className={styles.helpText}>
                                Specify the medical procedure or treatment you need
                            </small>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="preferredDestination">
                                <Globe size={16} />
                                Preferred Destination Country/City *
                            </label>
                            <input
                                type="text"
                                id="preferredDestination"
                                name="preferredDestination"
                                value={formData.preferredDestination}
                                onChange={handleInputChange}
                                required
                                placeholder="e.g., India, Mumbai, Delhi"
                            />
                            <small className={styles.helpText}>
                                Which country or city would you prefer for treatment?
                            </small>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="travelTiming">Travel Timing</label>
                            <select
                                id="travelTiming"
                                name="travelTiming"
                                value={formData.travelTiming}
                                onChange={handleInputChange}
                            >
                                <option value="">Select timing</option>
                                <option value="urgent">Urgent (Within 1 month)</option>
                                <option value="soon">Soon (Within 3 months)</option>
                                <option value="planning">Planning Ahead (3-6 months)</option>
                                <option value="exploring">Just Exploring Options</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="packageType">Package Type</label>
                            <select
                                id="packageType"
                                name="packageType"
                                value={formData.packageType}
                                onChange={handleInputChange}
                            >
                                <option value="">Select package</option>
                                <option value="basic">Basic (Treatment only)</option>
                                <option value="standard">Standard (Treatment + Accommodation)</option>
                                <option value="premium">Premium (Treatment + Accommodation + Travel)</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* Medical Information */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        <Stethoscope size={20} />
                        Medical Information & Symptoms
                    </h2>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroupFull}>
                            <label htmlFor="diagnosis">Diagnosis / Symptoms Description *</label>
                            <textarea
                                id="diagnosis"
                                name="diagnosis"
                                value={formData.diagnosis}
                                onChange={handleInputChange}
                                required
                                rows={5}
                                placeholder="Describe your symptoms, diagnosis, or medical condition in detail..."
                            />
                            <small className={styles.helpText}>
                                Please provide as much detail as possible about your condition
                            </small>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="duration">Duration of Condition</label>
                            <input
                                type="text"
                                id="duration"
                                name="duration"
                                value={formData.duration}
                                onChange={handleInputChange}
                                placeholder="e.g., 6 months, 2 years"
                            />
                        </div>

                        <div className={styles.formGroupFull}>
                            <label htmlFor="existingConditions">Existing Medical Conditions</label>
                            <textarea
                                id="existingConditions"
                                name="existingConditions"
                                value={formData.existingConditions}
                                onChange={handleInputChange}
                                rows={3}
                                placeholder="List any existing medical conditions (comma-separated)"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="medications">Current Medications</label>
                            <input
                                type="text"
                                id="medications"
                                name="medications"
                                value={formData.medications}
                                onChange={handleInputChange}
                                placeholder="List current medications"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="allergies">Allergies</label>
                            <input
                                type="text"
                                id="allergies"
                                name="allergies"
                                value={formData.allergies}
                                onChange={handleInputChange}
                                placeholder="List any allergies"
                            />
                        </div>
                    </div>
                </section>

                {/* File Uploads */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        <FileText size={20} />
                        Medical Reports & Documents
                    </h2>
                    <div className={styles.formGroupFull}>
                        <label htmlFor="files">Upload Medical Reports</label>
                        <div className={styles.fileUploadArea} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); addFiles(Array.from(event.dataTransfer.files)); }}>
                            <input
                                type="file"
                                id="files"
                                name="files"
                                multiple
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.dcm"
                                onChange={event => { addFiles(Array.from(event.target.files ?? [])); event.target.value = ''; }}
                                className={styles.fileInput}
                            />
                            <label htmlFor="files" className={styles.fileInputLabel}>
                                <Upload size={24} />
                                <span>Click to upload or drag and drop</span>
                                <small>PDF, DOC, DOCX, JPG, PNG, DICOM (Max 10MB per file)</small>
                            </label>
                        </div>

                        {uploadedFiles.length > 0 && (
                            <div className={styles.fileList}>
                                {uploadedFiles.map((uploadedFile, index) => (
                                    <div key={index} className={styles.fileItem}>
                                        <FileText size={16} />
                                        <span className={styles.fileName}>{uploadedFile.file.name}</span>
                                        <span className={styles.fileSize}>
                                            {(uploadedFile.file.size / 1024 / 1024).toFixed(2)} MB
                                        </span>
                                        <button
                                            type="button"
                                            aria-label={`Remove ${uploadedFile.file.name}`}
                                            onClick={() => removeFile(index)}
                                            className={styles.removeFileButton}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Error Message */}
                {error && (
                    <div role="alert" className={styles.errorMessage}>
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Submit Button */}
                <div className={styles.formActions}>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className={styles.cancelButton}
                        disabled={submitting}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={submitting}
                    >
                        {submitting ? (
                            <>
                                <span className={styles.spinner}></span>
                                Submitting...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 size={20} />
                                Submit Medical Request
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

