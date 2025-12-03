'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Building2,
    Save,
    X,
    ArrowLeft,
    Info,
    Image as ImageIcon,
    Globe,
    MapPin,
    Users,
    Award,
    BedDouble,
    Stethoscope,
    Plane,
    Mail,
    Link as LinkIcon,
    Search,
    CheckCircle2,
    AlertCircle,
    Loader2
} from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import styles from './hospital-form.module.css';

export default function HospitalForm({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const isNew = id === 'new';

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        type: '',
        city: '',
        tagline: '',
        overview: '',
        accreditations: '',
        bedCount: '',
        specialties: '',
        flagshipTreatments: '',
        suitableFor: '',
        airportInfo: '',
        internalContact: '',
        websiteUrl: '',
        isPartner: false,
        destinationId: '',
        heroImage: '',
        logo: '',
        seoTitle: '',
        seoDesc: ''
    });
    const [destinations, setDestinations] = useState<any[]>([]);
    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [members, setMembers] = useState<any[]>([]);
    const [memberEmail, setMemberEmail] = useState('');
    const [memberRole, setMemberRole] = useState('COORDINATOR');
    const [memberSaving, setMemberSaving] = useState(false);
    const [activeStep, setActiveStep] = useState(1);
    const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

    const steps = [
        { id: 1, label: 'Basic Info', icon: Info },
        { id: 2, label: 'Details', icon: Stethoscope },
        { id: 3, label: 'Media', icon: ImageIcon },
        { id: 4, label: 'Contact', icon: Mail },
        { id: 5, label: 'SEO', icon: Search },
    ];

    useEffect(() => {
        fetchDestinations();
        if (!isNew) {
            fetchHospital();
        }
    }, [id]);

    useEffect(() => {
        if (isNew) {
            // Check which steps are completed
            const completed = new Set<number>();
            if (formData.name && formData.slug && formData.city) completed.add(1);
            if (formData.type || formData.specialties || formData.bedCount) completed.add(2);
            if (formData.heroImage || formData.logo) completed.add(3);
            if (formData.websiteUrl || formData.internalContact) completed.add(4);
            if (formData.seoTitle || formData.seoDesc) completed.add(5);
            setCompletedSteps(completed);
        }
    }, [formData, isNew]);

    const fetchDestinations = async () => {
        try {
            const res = await fetch('/api/admin/destinations');
            const data = await res.json();
            setDestinations(data.destinations || []);
        } catch (error) {
            console.error('Error fetching destinations:', error);
        }
    };

    const fetchHospital = async () => {
        try {
            const res = await fetch(`/api/admin/hospitals/${id}`);
            const data = await res.json();
            if (data.hospital) {
                const h = data.hospital;
                setFormData({
                    name: h.name || '',
                    slug: h.slug || '',
                    type: h.type || '',
                    city: h.city || '',
                    tagline: h.tagline || '',
                    overview: h.overview || '',
                    accreditations: h.accreditations || '',
                    bedCount: h.bedCount || '',
                    specialties: h.specialties || '',
                    flagshipTreatments: h.flagshipTreatments || '',
                    suitableFor: h.suitableFor || '',
                    airportInfo: h.airportInfo || '',
                    internalContact: h.internalContact || '',
                    websiteUrl: h.websiteUrl || '',
                    isPartner: h.isPartner || false,
                    destinationId: h.destinationId || '',
                    heroImage: h.heroImage || '',
                    logo: h.logo || '',
                    seoTitle: h.seoTitle || '',
                    seoDesc: h.seoDesc || '',
                });
                setMembers(h.hospitalMembers || []);
            }
        } catch (error) {
            console.error('Error fetching hospital:', error);
            setError('Failed to load hospital data');
        } finally {
            setLoading(false);
        }
    };

    const addMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!memberEmail) return;
        setMemberSaving(true);
        setError('');
        try {
            const res = await fetch(`/api/admin/hospitals/${id}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: memberEmail, role: memberRole }),
            });
            if (res.ok) {
                setMemberEmail('');
                setMemberRole('COORDINATOR');
                setSuccess('Member added successfully');
                setTimeout(() => setSuccess(''), 3000);
                fetchHospital();
            } else {
                const payload = await res.json().catch(() => ({}));
                setError(payload.error || 'Unable to add member');
            }
        } catch (error) {
            console.error('Error adding member:', error);
            setError('Failed to add member');
        } finally {
            setMemberSaving(false);
        }
    };

    const removeMember = async (memberId: string) => {
        if (!confirm('Remove this hospital member?')) return;
        try {
            const res = await fetch(`/api/admin/hospitals/${id}/members?memberId=${memberId}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                setSuccess('Member removed successfully');
                setTimeout(() => setSuccess(''), 3000);
                fetchHospital();
            } else {
                const payload = await res.json().catch(() => ({}));
                setError(payload.error || 'Unable to remove member');
            }
        } catch (error) {
            console.error('Error removing member:', error);
            setError('Failed to remove member');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Auto-generate slug from name
        if (name === 'name' && isNew) {
            const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            setFormData(prev => ({ ...prev, slug }));
        }
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: checked }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const url = isNew ? '/api/admin/hospitals' : `/api/admin/hospitals/${id}`;
            const method = isNew ? 'POST' : 'PUT';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setSuccess(isNew ? 'Hospital created successfully!' : 'Hospital updated successfully!');
                setTimeout(() => {
                    router.push('/admin/hospitals');
                }, 1500);
            } else {
                const data = await res.json();
                setError(data.error || 'Error saving hospital');
            }
        } catch (error) {
            console.error('Error saving hospital:', error);
            setError('Failed to save hospital. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingState}>
                    <Loader2 className={styles.loadingSpinner} />
                    <p>Loading hospital data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <Link href="/admin/hospitals" className={styles.backButton}>
                            <ArrowLeft className={styles.backIcon} />
                        </Link>
                        <div className={styles.iconWrapper}>
                            <Building2 className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>{isNew ? 'Create New Hospital' : `Edit Hospital`}</h1>
                            <p className={styles.subtitle}>
                                {isNew 
                                    ? 'Add a new hospital to the platform and start managing treatments'
                                    : `Managing: ${formData.name || 'Hospital'}`}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Welcome Banner for New Hospital */}
            {isNew && (
                <div className={styles.welcomeBanner}>
                    <div className={styles.welcomeContent}>
                        <div className={styles.welcomeIcon}>
                            <Building2 />
                        </div>
                        <div className={styles.welcomeText}>
                            <h3>Welcome! Let's add your first hospital</h3>
                            <p>Fill in the information below to create a new hospital profile. You can always edit these details later.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Step Progress Indicator for New Hospital */}
            {isNew && (
                <div className={styles.stepsContainer}>
                    <div className={styles.steps}>
                        {steps.map((step, index) => {
                            const StepIcon = step.icon;
                            const isCompleted = completedSteps.has(step.id);
                            const isActive = activeStep === step.id;
                            return (
                                <div
                                    key={step.id}
                                    className={`${styles.step} ${isActive ? styles.stepActive : ''} ${isCompleted ? styles.stepCompleted : ''}`}
                                    onClick={() => setActiveStep(step.id)}
                                >
                                    <div className={styles.stepIcon}>
                                        {isCompleted ? (
                                            <CheckCircle2 />
                                        ) : (
                                            <StepIcon />
                                        )}
                                    </div>
                                    <span className={styles.stepLabel}>{step.label}</span>
                                    {index < steps.length - 1 && <div className={styles.stepConnector} />}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Messages */}
            {error && (
                <div className={`${styles.message} ${styles.error}`}>
                    <AlertCircle className={styles.messageIcon} />
                    <span>{error}</span>
                </div>
            )}
            {success && (
                <div className={`${styles.message} ${styles.success}`}>
                    <CheckCircle2 className={styles.messageIcon} />
                    <span>{success}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* Basic Information */}
                <div 
                    className={`${styles.section} ${isNew && activeStep === 1 ? styles.sectionActive : ''}`}
                    onClick={() => isNew && setActiveStep(1)}
                >
                    <div className={styles.sectionHeader}>
                        <Info className={styles.sectionIcon} />
                        <div>
                            <h2>Basic Information</h2>
                            <p>Essential details about the hospital</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <label htmlFor="name">
                                    <Building2 className={styles.fieldIcon} />
                                    Hospital Name *
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Apollo Hospitals"
                                />
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="slug">
                                    <LinkIcon className={styles.fieldIcon} />
                                    URL Slug *
                                </label>
                                <input
                                    type="text"
                                    id="slug"
                                    name="slug"
                                    value={formData.slug}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. apollo-hospitals"
                                />
                                <span className={styles.helpText}>Auto-generated from name</span>
                            </div>
                        </div>

                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <label htmlFor="city">
                                    <MapPin className={styles.fieldIcon} />
                                    City *
                                </label>
                                <input
                                    type="text"
                                    id="city"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Bangalore"
                                />
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="destinationId">
                                    <Globe className={styles.fieldIcon} />
                                    Destination
                                </label>
                                <select
                                    id="destinationId"
                                    name="destinationId"
                                    value={formData.destinationId || ''}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Destination</option>
                                    {destinations.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="tagline">
                                <Award className={styles.fieldIcon} />
                                Tagline
                            </label>
                            <input
                                type="text"
                                id="tagline"
                                name="tagline"
                                value={formData.tagline || ''}
                                onChange={handleChange}
                                placeholder="e.g. Excellence in Healthcare"
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="overview">
                                <Info className={styles.fieldIcon} />
                                Overview
                            </label>
                            <textarea
                                id="overview"
                                name="overview"
                                value={formData.overview || ''}
                                onChange={handleChange}
                                rows={5}
                                placeholder="Provide a comprehensive overview of the hospital..."
                            />
                        </div>
                    </div>
                </div>

                {/* Hospital Details */}
                <div 
                    className={`${styles.section} ${isNew && activeStep === 2 ? styles.sectionActive : ''}`}
                    onClick={() => isNew && setActiveStep(2)}
                >
                    <div className={styles.sectionHeader}>
                        <Stethoscope className={styles.sectionIcon} />
                        <div>
                            <h2>Hospital Details</h2>
                            <p>Specialties, capacity, and facilities</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <label htmlFor="type">
                                    <Building2 className={styles.fieldIcon} />
                                    Hospital Type
                                </label>
                                <input
                                    type="text"
                                    id="type"
                                    name="type"
                                    value={formData.type || ''}
                                    onChange={handleChange}
                                    placeholder="e.g. Multi-specialty, Super-specialty"
                                />
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="bedCount">
                                    <BedDouble className={styles.fieldIcon} />
                                    Bed Count
                                </label>
                                <input
                                    type="number"
                                    id="bedCount"
                                    name="bedCount"
                                    value={formData.bedCount || ''}
                                    onChange={handleChange}
                                    placeholder="e.g. 500"
                                />
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="specialties">
                                <Stethoscope className={styles.fieldIcon} />
                                Specialties
                            </label>
                            <textarea
                                id="specialties"
                                name="specialties"
                                value={formData.specialties || ''}
                                onChange={handleChange}
                                rows={3}
                                placeholder="List specialties separated by commas (e.g. Cardiology, Oncology, Orthopedics)"
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="flagshipTreatments">
                                <Award className={styles.fieldIcon} />
                                Flagship Treatments
                            </label>
                            <textarea
                                id="flagshipTreatments"
                                name="flagshipTreatments"
                                value={formData.flagshipTreatments || ''}
                                onChange={handleChange}
                                rows={3}
                                placeholder="List flagship treatments or procedures"
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="accreditations">
                                <Award className={styles.fieldIcon} />
                                Accreditations
                            </label>
                            <textarea
                                id="accreditations"
                                name="accreditations"
                                value={formData.accreditations || ''}
                                onChange={handleChange}
                                rows={2}
                                placeholder="e.g. JCI Accredited, NABH Certified"
                            />
                        </div>
                    </div>
                </div>

                {/* Media */}
                <div 
                    className={`${styles.section} ${isNew && activeStep === 3 ? styles.sectionActive : ''}`}
                    onClick={() => isNew && setActiveStep(3)}
                >
                    <div className={styles.sectionHeader}>
                        <ImageIcon className={styles.sectionIcon} />
                        <div>
                            <h2>Media & Branding</h2>
                            <p>Hospital images and visual assets</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <label>
                                    <ImageIcon className={styles.fieldIcon} />
                                    Hero Image
                                </label>
                                <ImageUpload
                                    bucket="images"
                                    currentImage={formData.heroImage}
                                    onUploadComplete={(url) => {
                                        setFormData({ ...formData, heroImage: url });
                                    }}
                                    maxSize={5}
                                />
                            </div>
                            <div className={styles.field}>
                                <label>
                                    <ImageIcon className={styles.fieldIcon} />
                                    Logo
                                </label>
                                <ImageUpload
                                    bucket="images"
                                    currentImage={formData.logo}
                                    onUploadComplete={(url) => {
                                        setFormData({ ...formData, logo: url });
                                    }}
                                    maxSize={2}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Travel & Logistics */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Plane className={styles.sectionIcon} />
                        <div>
                            <h2>Travel & Logistics</h2>
                            <p>Information for patient travel planning</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.field}>
                            <label htmlFor="airportInfo">
                                <Plane className={styles.fieldIcon} />
                                Airport Information
                            </label>
                            <textarea
                                id="airportInfo"
                                name="airportInfo"
                                value={formData.airportInfo || ''}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Nearest airport, distance, transportation options"
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="suitableFor">
                                <Info className={styles.fieldIcon} />
                                Suitable For
                            </label>
                            <textarea
                                id="suitableFor"
                                name="suitableFor"
                                value={formData.suitableFor || ''}
                                onChange={handleChange}
                                rows={2}
                                placeholder="Patient types or conditions this hospital is best suited for"
                            />
                        </div>
                    </div>
                </div>

                {/* Contact & Links */}
                <div 
                    className={`${styles.section} ${isNew && activeStep === 4 ? styles.sectionActive : ''}`}
                    onClick={() => isNew && setActiveStep(4)}
                >
                    <div className={styles.sectionHeader}>
                        <Mail className={styles.sectionIcon} />
                        <div>
                            <h2>Contact & Links</h2>
                            <p>Hospital contact information and website</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <label htmlFor="internalContact">
                                    <Mail className={styles.fieldIcon} />
                                    Internal Contact
                                </label>
                                <input
                                    type="text"
                                    id="internalContact"
                                    name="internalContact"
                                    value={formData.internalContact || ''}
                                    onChange={handleChange}
                                    placeholder="Internal contact person or email"
                                />
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="websiteUrl">
                                    <LinkIcon className={styles.fieldIcon} />
                                    Website URL
                                </label>
                                <input
                                    type="url"
                                    id="websiteUrl"
                                    name="websiteUrl"
                                    value={formData.websiteUrl || ''}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Settings */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Award className={styles.sectionIcon} />
                        <div>
                            <h2>Settings</h2>
                            <p>Hospital status and preferences</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.field}>
                            <div className={styles.toggleField}>
                                <div>
                                    <label htmlFor="isPartner">Partner Hospital</label>
                                    <span className={styles.helpText}>
                                        Mark as partner hospital for featured placement
                                    </span>
                                </div>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        id="isPartner"
                                        name="isPartner"
                                        checked={formData.isPartner}
                                        onChange={handleCheckboxChange}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SEO Settings */}
                <div 
                    className={`${styles.section} ${isNew && activeStep === 5 ? styles.sectionActive : ''}`}
                    onClick={() => isNew && setActiveStep(5)}
                >
                    <div className={styles.sectionHeader}>
                        <Search className={styles.sectionIcon} />
                        <div>
                            <h2>SEO Settings</h2>
                            <p>Search engine optimization metadata</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <div className={styles.field}>
                            <label htmlFor="seoTitle">
                                <Search className={styles.fieldIcon} />
                                SEO Title
                            </label>
                            <input
                                type="text"
                                id="seoTitle"
                                name="seoTitle"
                                value={formData.seoTitle || ''}
                                onChange={handleChange}
                                placeholder="Optimized title for search engines"
                            />
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="seoDesc">
                                <Search className={styles.fieldIcon} />
                                SEO Description
                            </label>
                            <textarea
                                id="seoDesc"
                                name="seoDesc"
                                value={formData.seoDesc || ''}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Meta description for search engines (150-160 characters)"
                            />
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className={styles.actions}>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className={styles.cancelBtn}
                    >
                        <X className={styles.buttonIcon} />
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className={styles.saveBtn}
                    >
                        {saving ? (
                            <>
                                <Loader2 className={`${styles.buttonIcon} ${styles.spinning}`} />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className={styles.buttonIcon} />
                                {isNew ? 'Create Hospital' : 'Save Changes'}
                            </>
                        )}
                    </button>
                </div>
            </form>

            {/* Hospital Members Section (Edit Mode Only) */}
            {!isNew && (
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <Users className={styles.sectionIcon} />
                        <div>
                            <h2>Hospital Members</h2>
                            <p>Manage hospital portal access and team members</p>
                        </div>
                    </div>
                    <div className={styles.sectionContent}>
                        <form onSubmit={addMember} className={styles.memberForm}>
                            <div className={styles.memberInputs}>
                                <div className={styles.field}>
                                    <input
                                        type="email"
                                        placeholder="user@example.com"
                                        value={memberEmail}
                                        onChange={(e) => setMemberEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className={styles.field}>
                                    <select
                                        value={memberRole}
                                        onChange={(e) => setMemberRole(e.target.value)}
                                    >
                                        <option value="COORDINATOR">Coordinator</option>
                                        <option value="BILLING">Billing</option>
                                        <option value="LIAISON">Liaison</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={memberSaving}
                                    className={styles.addMemberBtn}
                                >
                                    {memberSaving ? (
                                        <>
                                            <Loader2 className={`${styles.buttonIcon} ${styles.spinning}`} />
                                            Adding...
                                        </>
                                    ) : (
                                        <>
                                            <Users className={styles.buttonIcon} />
                                            Add Member
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {members.length === 0 ? (
                            <div className={styles.emptyMembers}>
                                <Users className={styles.emptyIcon} />
                                <p>No members yet. Add at least one member to grant hospital portal access.</p>
                            </div>
                        ) : (
                            <div className={styles.membersList}>
                                {members.map((member: any) => (
                                    <div key={member.id} className={styles.memberCard}>
                                        <div className={styles.memberInfo}>
                                            <div className={styles.memberAvatar}>
                                                {(member.user?.name?.[0] || member.user?.email?.[0] || 'U').toUpperCase()}
                                            </div>
                                            <div>
                                                <div className={styles.memberName}>
                                                    {member.user?.name || member.user?.email || 'User'}
                                                </div>
                                                <div className={styles.memberDetails}>
                                                    {member.user?.email} • {member.role}
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeMember(member.id)}
                                            className={styles.removeBtn}
                                        >
                                            <X className={styles.buttonIcon} />
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
