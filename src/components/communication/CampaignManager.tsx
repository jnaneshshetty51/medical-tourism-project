'use client';

import { useState, useEffect } from 'react';
import { Send, Plus, Users, Mail, X, Eye, Calendar } from 'lucide-react';
import styles from './CampaignManager.module.css';

interface Campaign {
    id: string;
    name: string;
    subject: string;
    content?: string;
    targetRole: string;
    status: string;
    sentAt: string | null;
    logs: any[];
}

export function CampaignManager() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [previewCampaign, setPreviewCampaign] = useState<Campaign | null>(null);

    // Form state
    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [targetRole, setTargetRole] = useState('PATIENT');

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        try {
            const res = await fetch('/api/communication/campaigns');
            if (res.ok) {
                const data = await res.json();
                setCampaigns(data.campaigns || []);
            }
        } catch (error) {
            console.error('Error fetching campaigns:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/communication/campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'CREATE',
                    name,
                    subject,
                    content,
                    targetRole
                })
            });

            if (res.ok) {
                setShowForm(false);
                setName('');
                setSubject('');
                setContent('');
                fetchCampaigns();
            }
        } catch (error) {
            console.error('Error creating campaign:', error);
        }
    };

    const handleSend = async (campaignId: string) => {
        if (!confirm('Are you sure you want to send this campaign?')) return;

        try {
            const res = await fetch('/api/communication/campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'SEND',
                    campaignId
                })
            });

            if (res.ok) {
                alert('Campaign sent successfully!');
                fetchCampaigns();
            }
        } catch (error) {
            console.error('Error sending campaign:', error);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Email Campaigns</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className={styles.createBtn}
                >
                    <Plus className={styles.btnIcon} />
                    New Campaign
                </button>
            </div>

            {showForm && (
                <div className={styles.formCard}>
                    <div className={styles.formHeader}>
                        <h3 className={styles.formTitle}>Create New Campaign</h3>
                        <button
                            onClick={() => setShowForm(false)}
                            className={styles.closeBtn}
                        >
                            <X className={styles.closeIcon} />
                        </button>
                    </div>
                    <form onSubmit={handleCreate} className={styles.form}>
                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Campaign Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className={styles.input}
                                    placeholder="e.g. Monthly Newsletter"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Target Audience</label>
                                <select
                                    value={targetRole}
                                    onChange={(e) => setTargetRole(e.target.value)}
                                    className={styles.select}
                                >
                                    <option value="PATIENT">Patients</option>
                                    <option value="STAFF">Staff</option>
                                    <option value="ALL">All Users</option>
                                </select>
                            </div>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Email Subject</label>
                            <input
                                type="text"
                                required
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className={styles.input}
                                placeholder="Enter email subject line"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Content (HTML)</label>
                            <textarea
                                required
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                rows={8}
                                className={styles.textarea}
                                placeholder="<h1>Hello!</h1><p>This is your update.</p>"
                            />
                        </div>
                        <div className={styles.formActions}>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className={styles.cancelBtn}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className={styles.submitBtn}
                            >
                                Create Draft
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.spinner}></div>
                    <p>Loading campaigns...</p>
                </div>
            ) : campaigns.length === 0 ? (
                <div className={styles.emptyState}>
                    <Mail className={styles.emptyIcon} />
                    <h3>No campaigns found</h3>
                    <p>Create your first email campaign to get started.</p>
                    <button
                        onClick={() => setShowForm(true)}
                        className={styles.emptyActionBtn}
                    >
                        <Plus className={styles.btnIcon} />
                        Create Campaign
                    </button>
                </div>
            ) : (
                <div className={styles.campaignsList}>
                    {campaigns.map((campaign) => (
                        <div key={campaign.id} className={styles.campaignCard}>
                            <div className={styles.campaignHeader}>
                                <div className={styles.campaignInfo}>
                                    <div className={styles.campaignTitleRow}>
                                        <h4 className={styles.campaignName}>{campaign.name}</h4>
                                        <span className={`${styles.statusBadge} ${
                                            campaign.status === 'SENT' ? styles.statusSent : styles.statusDraft
                                        }`}>
                                            {campaign.status}
                                        </span>
                                    </div>
                                    <p className={styles.campaignSubject}>Subject: {campaign.subject}</p>
                                    <div className={styles.campaignMeta}>
                                        <span className={styles.metaItem}>
                                            <Users className={styles.metaIcon} />
                                            Target: {campaign.targetRole}
                                        </span>
                                        {campaign.sentAt && (
                                            <span className={styles.metaItem}>
                                                <Calendar className={styles.metaIcon} />
                                                Sent: {new Date(campaign.sentAt).toLocaleDateString()}
                                            </span>
                                        )}
                                        {campaign.logs && campaign.logs.length > 0 && (
                                            <span className={styles.metaItem}>
                                                <Mail className={styles.metaIcon} />
                                                {campaign.logs.length} recipients
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.campaignActions}>
                                    {campaign.status === 'DRAFT' && (
                                        <button
                                            onClick={() => handleSend(campaign.id)}
                                            className={styles.sendBtn}
                                        >
                                            <Send className={styles.actionIcon} />
                                            Send Now
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setPreviewCampaign(campaign)}
                                        className={styles.previewBtn}
                                    >
                                        <Eye className={styles.actionIcon} />
                                        Preview
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Preview Modal */}
            {previewCampaign && (
                <div className={styles.modalOverlay} onClick={() => setPreviewCampaign(null)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3 className={styles.modalTitle}>Campaign Preview</h3>
                            <button
                                onClick={() => setPreviewCampaign(null)}
                                className={styles.modalClose}
                            >
                                <X className={styles.closeIcon} />
                            </button>
                        </div>
                        <div className={styles.modalContent}>
                            <div className={styles.previewHeader}>
                                <p className={styles.previewSubject}>Subject: {previewCampaign.subject}</p>
                                <p className={styles.previewTarget}>To: {previewCampaign.targetRole}</p>
                            </div>
                            <div 
                                className={styles.previewBody}
                                dangerouslySetInnerHTML={{ __html: previewCampaign.content || '<p>No content</p>' }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
