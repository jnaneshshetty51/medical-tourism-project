'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from '@/app/admin/admin-shared.module.css';
import ImageUpload from '@/components/ImageUpload';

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
    const [members, setMembers] = useState<any[]>([]);
    const [memberEmail, setMemberEmail] = useState('');
    const [memberRole, setMemberRole] = useState('COORDINATOR');
    const [memberSaving, setMemberSaving] = useState(false);

    useEffect(() => {
        fetchDestinations();
        if (!isNew) {
            fetchHospital();
        }
    }, [id]);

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
        } finally {
            setLoading(false);
        }
    };

    const addMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!memberEmail) return;
        setMemberSaving(true);
        try {
            const res = await fetch(`/api/admin/hospitals/${id}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: memberEmail, role: memberRole }),
            });
            if (res.ok) {
                setMemberEmail('');
                setMemberRole('COORDINATOR');
                fetchHospital();
            } else {
                const payload = await res.json().catch(() => ({}));
                alert(payload.error || 'Unable to add member');
            }
        } catch (error) {
            console.error('Error adding member:', error);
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
                fetchHospital();
            } else {
                const payload = await res.json().catch(() => ({}));
                alert(payload.error || 'Unable to remove member');
            }
        } catch (error) {
            console.error('Error removing member:', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: checked }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const url = isNew ? '/api/admin/hospitals' : `/api/admin/hospitals/${id}`;
            const method = isNew ? 'POST' : 'PUT';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                router.push('/admin/hospitals');
            } else {
                alert('Error saving hospital');
            }
        } catch (error) {
            console.error('Error saving hospital:', error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div>Loading...</div>
        );
    }

    return (
        <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '2rem' }}>
                {isNew ? 'New Hospital' : `Edit Hospital: ${formData.name}`}
            </h1>
            <div className={styles.container} style={{ maxWidth: '800px', margin: '0 auto' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Slug</label>
                            <input
                                type="text"
                                name="slug"
                                value={formData.slug}
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>City</label>
                            <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Destination</label>
                            <select
                                name="destinationId"
                                value={formData.destinationId || ''}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                            >
                                <option value="">Select Destination</option>
                                {destinations.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Tagline</label>
                        <input
                            type="text"
                            name="tagline"
                            value={formData.tagline || ''}
                            onChange={handleChange}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Hero Image</label>
                        <ImageUpload
                            bucket="images"
                            currentImage={formData.heroImage}
                            onUploadComplete={(url) => {
                                setFormData({ ...formData, heroImage: url });
                            }}
                            maxSize={5}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Overview</label>
                        <textarea
                            name="overview"
                            value={formData.overview || ''}
                            onChange={handleChange}
                            rows={4}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd', fontFamily: 'inherit' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Type</label>
                            <input
                                type="text"
                                name="type"
                                placeholder="e.g. Multi-specialty"
                                value={formData.type || ''}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Bed Count</label>
                            <input
                                type="number"
                                name="bedCount"
                                value={formData.bedCount || ''}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
                            <input
                                type="checkbox"
                                name="isPartner"
                                checked={formData.isPartner}
                                onChange={handleCheckboxChange}
                            />
                            Is Partner Hospital?
                        </label>
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>SEO Settings</h3>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>SEO Title</label>
                                <input
                                    type="text"
                                    name="seoTitle"
                                    value={formData.seoTitle || ''}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>SEO Description</label>
                                <textarea
                                    name="seoDesc"
                                    value={formData.seoDesc || ''}
                                    onChange={handleChange}
                                    rows={2}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #ddd', fontFamily: 'inherit' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'var(--color-primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: 600,
                                cursor: saving ? 'not-allowed' : 'pointer',
                                opacity: saving ? 0.7 : 1
                            }}
                        >
                            {saving ? 'Saving...' : 'Save Hospital'}
                        </button>
                        <button
                            type="button"
                            onClick={() => router.back()}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'white',
                                color: '#666',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>

            {!isNew && (
                <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Hospital Members</h2>
                    <form onSubmit={addMember} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                        <input
                            type="email"
                            placeholder="user@example.com"
                            value={memberEmail}
                            onChange={(e) => setMemberEmail(e.target.value)}
                            required
                            style={{ flex: 1, minWidth: '220px', padding: '0.65rem', borderRadius: '6px', border: '1px solid #ddd' }}
                        />
                        <select
                            value={memberRole}
                            onChange={(e) => setMemberRole(e.target.value)}
                            style={{ width: '160px', padding: '0.65rem', borderRadius: '6px', border: '1px solid #ddd' }}
                        >
                            <option value="COORDINATOR">Coordinator</option>
                            <option value="BILLING">Billing</option>
                            <option value="LIAISON">Liaison</option>
                        </select>
                        <button
                            type="submit"
                            disabled={memberSaving}
                            style={{
                                padding: '0.65rem 1.25rem',
                                borderRadius: '6px',
                                border: 'none',
                                background: 'var(--color-primary)',
                                color: '#fff',
                                fontWeight: 600,
                                cursor: memberSaving ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {memberSaving ? 'Adding...' : 'Add Member'}
                        </button>
                    </form>

                    {members.length === 0 ? (
                        <p style={{ color: '#64748b' }}>No coordinators yet. Add at least one member to grant hospital portal access.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {members.map((member: any) => (
                                <div
                                    key={member.id}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem 1rem',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                    }}
                                >
                                    <div>
                                        <p style={{ fontWeight: 600 }}>{member.user?.name || member.user?.email || 'User'}</p>
                                        <p style={{ fontSize: '0.85rem', color: '#475569' }}>
                                            {member.user?.email} • {member.role}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => removeMember(member.id)}
                                        style={{
                                            border: 'none',
                                            background: '#fee2e2',
                                            color: '#b91c1c',
                                            padding: '0.35rem 0.75rem',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
