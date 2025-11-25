'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { submitEnquiry } from './actions';
import { Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react';

const STORAGE_KEY = 'treatment_plan_form_data';

interface FormErrors {
    [key: string]: string;
}

export default function GetTreatmentPlan() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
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
        files: [] as File[],
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [uploadedFiles, setUploadedFiles] = useState<Array<{ file: File; preview?: string }>>([]);

    // Load saved progress from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Restore form data (excluding files as they can't be stored)
                setFormData(prev => ({
                    ...prev,
                    ...parsed,
                    files: [] // Files need to be re-uploaded
                }));
                if (parsed.currentStep) {
                    setStep(parsed.currentStep);
                }
            } catch (e) {
                console.error('Error loading saved form data:', e);
            }
        }
    }, []);

    // Save progress to localStorage
    useEffect(() => {
        const dataToSave = {
            ...formData,
            files: [], // Don't save files
            currentStep: step,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }, [formData, step]);

    // Clear saved data on successful submission
    const clearSavedData = () => {
        localStorage.removeItem(STORAGE_KEY);
    };

    const validateStep = (stepNumber: number): boolean => {
        const newErrors: FormErrors = {};

        if (stepNumber === 1) {
            if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
            if (!formData.age || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) {
                newErrors.age = 'Please enter a valid age';
            }
            if (!formData.gender) newErrors.gender = 'Gender is required';
            if (!formData.country.trim()) newErrors.country = 'Country is required';
            if (!formData.email.trim()) {
                newErrors.email = 'Email is required';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                newErrors.email = 'Please enter a valid email address';
            }
            if (!formData.whatsapp.trim()) {
                newErrors.whatsapp = 'WhatsApp number is required';
            } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.whatsapp.replace(/\s/g, ''))) {
                newErrors.whatsapp = 'Please enter a valid phone number';
            }
        } else if (stepNumber === 2) {
            if (!formData.treatmentType) newErrors.treatmentType = 'Treatment type is required';
        } else if (stepNumber === 3) {
            if (!formData.diagnosis.trim()) newErrors.diagnosis = 'Diagnosis is required';
            if (!formData.duration.trim()) newErrors.duration = 'Duration is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const maxSize = 10 * 1024 * 1024; // 10MB
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

        const validFiles: File[] = [];
        const newErrors: FormErrors = { ...errors };

        files.forEach((file) => {
            if (file.size > maxSize) {
                newErrors.files = `File ${file.name} exceeds 10MB limit`;
                return;
            }
            if (!allowedTypes.includes(file.type)) {
                newErrors.files = `File ${file.name} is not a valid format (PDF, JPG, PNG only)`;
                return;
            }
            validFiles.push(file);
        });

        if (validFiles.length > 0) {
            setUploadedFiles(prev => [
                ...prev,
                ...validFiles.map(file => ({
                    file,
                    preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
                }))
            ]);
            setFormData(prev => ({ ...prev, files: [...prev.files, ...validFiles] }));
            delete newErrors.files;
        }

        setErrors(newErrors);
    };

    const removeFile = (index: number) => {
        setUploadedFiles(prev => {
            const newFiles = [...prev];
            const removed = newFiles.splice(index, 1)[0];
            if (removed.preview) {
                URL.revokeObjectURL(removed.preview);
            }
            return newFiles;
        });
        setFormData(prev => ({
            ...prev,
            files: prev.files.filter((_, i) => i !== index)
        }));
    };

    const handleNext = () => {
        if (validateStep(step)) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        setStep(step - 1);
        setErrors({});
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (step < 4) {
            handleNext();
            return;
        }

        // Final validation
        if (!validateStep(4)) {
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        try {
            // Create FormData to send to server action
            const data = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                if (key === 'files') {
                    // Files will be handled separately in the action
                    formData.files.forEach((file) => {
                        data.append('files', file);
                    });
                } else if (Array.isArray(value)) {
                    data.append(key, JSON.stringify(value));
                } else {
                    data.append(key, value as string);
                }
            });

            const result = await submitEnquiry(data);
            
            if (result.success) {
                clearSavedData();
                router.push('/thank-you');
            } else {
                setErrors({ submit: result.error || 'Something went wrong. Please try again.' });
            }
        } catch (error: any) {
            console.error(error);
            setErrors({ submit: error.message || 'Something went wrong. Please try again.' });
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
                <div className={`${styles.step} ${step > 1 ? styles.stepCompleted : ''} ${step === 1 ? styles.stepActive : ''}`}>
                    1. Personal
                </div>
                <div className={`${styles.step} ${step > 2 ? styles.stepCompleted : ''} ${step === 2 ? styles.stepActive : ''}`}>
                    2. Preferences
                </div>
                <div className={`${styles.step} ${step > 3 ? styles.stepCompleted : ''} ${step === 3 ? styles.stepActive : ''}`}>
                    3. Medical
                </div>
                <div className={`${styles.step} ${step === 4 ? styles.stepActive : ''}`}>
                    4. Reports
                </div>
            </div>

            {errors.submit && (
                <div className={styles.errorBanner}>
                    <AlertCircle size={20} />
                    <span>{errors.submit}</span>
                </div>
            )}

            <form className={styles.formCard} onSubmit={handleSubmit}>
                {step === 1 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Full Name *</label>
                            <input
                                required
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                                placeholder="e.g. John Doe"
                            />
                            {errors.fullName && <span className={styles.errorText}>{errors.fullName}</span>}
                        </div>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Age *</label>
                                <input
                                    required
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className={`${styles.input} ${errors.age ? styles.inputError : ''}`}
                                    placeholder="e.g. 45"
                                    min="1"
                                    max="120"
                                />
                                {errors.age && <span className={styles.errorText}>{errors.age}</span>}
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Gender *</label>
                                <select
                                    required
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className={`${styles.select} ${errors.gender ? styles.inputError : ''}`}
                                >
                                    <option value="">Select...</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                                {errors.gender && <span className={styles.errorText}>{errors.gender}</span>}
                            </div>
                        </div>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Country of Residence *</label>
                                <input
                                    required
                                    name="country"
                                    value={formData.country}
                                    onChange={handleChange}
                                    className={`${styles.input} ${errors.country ? styles.inputError : ''}`}
                                    placeholder="e.g. USA"
                                />
                                {errors.country && <span className={styles.errorText}>{errors.country}</span>}
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>City (Optional)</label>
                                <input
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    className={styles.input}
                                />
                            </div>
                        </div>
                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Email *</label>
                                <input
                                    required
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                                    placeholder="john@example.com"
                                />
                                {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>WhatsApp Number *</label>
                                <input
                                    required
                                    type="tel"
                                    name="whatsapp"
                                    value={formData.whatsapp}
                                    onChange={handleChange}
                                    className={`${styles.input} ${errors.whatsapp ? styles.inputError : ''}`}
                                    placeholder="+1 234 567 8900"
                                />
                                {errors.whatsapp && <span className={styles.errorText}>{errors.whatsapp}</span>}
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Treatment Type *</label>
                            <select
                                required
                                name="treatmentType"
                                value={formData.treatmentType}
                                onChange={handleChange}
                                className={`${styles.select} ${errors.treatmentType ? styles.inputError : ''}`}
                            >
                                <option value="">Select Treatment...</option>
                                <option value="Cardiac Surgery">Cardiac Surgery</option>
                                <option value="Oncology">Oncology (Cancer)</option>
                                <option value="IVF">IVF & Fertility</option>
                                <option value="Cosmetic Surgery">Cosmetic Surgery</option>
                                <option value="Dental">Dental Care</option>
                                <option value="Ayurveda">Ayurveda & Wellness</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.treatmentType && <span className={styles.errorText}>{errors.treatmentType}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Preferred Destination</label>
                            <select
                                name="preferredDestination"
                                value={formData.preferredDestination}
                                onChange={handleChange}
                                className={styles.select}
                            >
                                <option value="">I'm flexible / Suggest best city</option>
                                <option value="Bangalore">Bangalore</option>
                                <option value="Udupi">Udupi</option>
                                <option value="Mangalore">Mangalore</option>
                                <option value="Mysuru">Mysuru</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Tentative Travel Timing</label>
                            <input
                                name="travelTiming"
                                value={formData.travelTiming}
                                onChange={handleChange}
                                className={styles.input}
                                placeholder="e.g. Next month"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Package Preference</label>
                            <div className={styles.checkboxGroup}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="radio"
                                        name="packageType"
                                        value="treatment_only"
                                        checked={formData.packageType === 'treatment_only'}
                                        onChange={handleChange}
                                    />
                                    Treatment Only
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="radio"
                                        name="packageType"
                                        value="all_inclusive"
                                        checked={formData.packageType === 'all_inclusive'}
                                        onChange={handleChange}
                                    />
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
                            <textarea
                                required
                                name="diagnosis"
                                value={formData.diagnosis}
                                onChange={handleChange}
                                className={`${styles.textarea} ${errors.diagnosis ? styles.inputError : ''}`}
                                placeholder="Describe your medical condition..."
                            />
                            {errors.diagnosis && <span className={styles.errorText}>{errors.diagnosis}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Duration of Problem *</label>
                            <input
                                required
                                name="duration"
                                value={formData.duration}
                                onChange={handleChange}
                                className={`${styles.input} ${errors.duration ? styles.inputError : ''}`}
                                placeholder="e.g. 6 months"
                            />
                            {errors.duration && <span className={styles.errorText}>{errors.duration}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Existing Conditions</label>
                            <div className={styles.checkboxGroup}>
                                {['Diabetes', 'Hypertension', 'Heart Disease', 'Kidney Disease', 'None'].map(c => (
                                    <label key={c} className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            value={c}
                                            checked={formData.existingConditions.includes(c)}
                                            onChange={handleCheckboxChange}
                                        />
                                        {c}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Current Medications (Optional)</label>
                            <textarea
                                name="medications"
                                value={formData.medications}
                                onChange={handleChange}
                                className={styles.textarea}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Allergies (Optional)</label>
                            <textarea
                                name="allergies"
                                value={formData.allergies}
                                onChange={handleChange}
                                className={styles.textarea}
                                placeholder="List any known allergies..."
                            />
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="animate-fade-in">
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Upload Reports (Optional)</label>
                            <div
                                className={styles.fileUpload}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload size={24} style={{ marginBottom: '0.5rem', color: 'var(--color-primary)' }} />
                                <p>Click to upload PDF, JPG, PNG (Max 10MB per file)</p>
                                <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-500)', marginTop: '0.5rem' }}>
                                    You can upload multiple files
                                </p>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                style={{ display: 'none' }}
                            />
                            {errors.files && <span className={styles.errorText}>{errors.files}</span>}
                            
                            {uploadedFiles.length > 0 && (
                                <div className={styles.fileList}>
                                    {uploadedFiles.map((item, index) => (
                                        <div key={index} className={styles.fileItem}>
                                            {item.preview ? (
                                                <img src={item.preview} alt="Preview" className={styles.filePreview} />
                                            ) : (
                                                <div className={styles.fileIcon}>📄</div>
                                            )}
                                            <div className={styles.fileInfo}>
                                                <span className={styles.fileName}>{item.file.name}</span>
                                                <span className={styles.fileSize}>
                                                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                className={styles.fileRemove}
                                                aria-label="Remove file"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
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
                        <button
                            type="button"
                            onClick={handleBack}
                            className="btn"
                            style={{ border: '1px solid var(--color-gray-300)' }}
                            disabled={isSubmitting}
                        >
                            Back
                        </button>
                    ) : (
                        <div></div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmitting}
                    >
                        {step === 4
                            ? isSubmitting
                                ? 'Submitting...'
                                : 'Submit Request'
                            : 'Next Step'}
                    </button>
                </div>
            </form>
        </div>
    );
}
