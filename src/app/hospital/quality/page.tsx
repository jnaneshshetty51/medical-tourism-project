'use client';

import {
    AlertTriangle,
    CheckCircle,
    ClipboardCheck,
    FileText,
    Shield
} from 'lucide-react';
import styles from './quality.module.css';

export default function QualityPage() {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Quality & Governance</h1>
                    <p className="text-slate-500">Monitor compliance, SLAs, and incident reports.</p>
                </div>
            </div>

            {/* Top Scorecards */}
            <div className={styles.scoreGrid}>
                <div className={styles.scoreCard}>
                    <div className={`${styles.scoreRing} ${styles.ringSuccess}`}>
                        98%
                    </div>
                    <div className={styles.scoreContent}>
                        <div className={styles.scoreLabel}>Compliance Score</div>
                        <div className={styles.scoreValue}>Excellent Standing</div>
                    </div>
                    <Shield className="absolute right-4 top-4 text-slate-200" size={48} />
                </div>

                <div className={styles.scoreCard}>
                    <div className={`${styles.scoreRing} ${styles.ringWarning}`}>
                        92%
                    </div>
                    <div className={styles.scoreContent}>
                        <div className={styles.scoreLabel}>SLA Adherence</div>
                        <div className={styles.scoreValue}>Needs Attention</div>
                    </div>
                    <ClockSvg />
                </div>

                <div className={styles.scoreCard}>
                    <div className={`${styles.scoreRing} ${styles.ringSuccess}`}>
                        4.8
                    </div>
                    <div className={styles.scoreContent}>
                        <div className={styles.scoreLabel}>Patient Rating</div>
                        <div className={styles.scoreValue}>Based on 50 reviews</div>
                    </div>
                    <StarSvg />
                </div>
            </div>

            <div className={styles.mainGrid}>
                {/* Left Column: SLA & Incidents */}
                <div className="space-y-6">
                    {/* SLA Performance */}
                    <div className={styles.sectionCard}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>SLA Performance Tracker</h2>
                            <button className="text-sm text-indigo-600 font-medium">View Report</button>
                        </div>
                        <div className="space-y-2">
                            <SLAItem
                                name="Initial Case Response"
                                target="< 2 Hours"
                                current="1.5 Hours"
                                performance={95}
                                status="GOOD"
                            />
                            <SLAItem
                                name="Medical Opinion Submission"
                                target="< 24 Hours"
                                current="22 Hours"
                                performance={85}
                                status="GOOD"
                            />
                            <SLAItem
                                name="Discharge Summary Upload"
                                target="< 4 Hours post-discharge"
                                current="5.5 Hours"
                                performance={60}
                                status="POOR"
                            />
                        </div>
                    </div>

                    {/* Incident Log */}
                    <div className={styles.sectionCard}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>Recent Incidents</h2>
                            <button className="text-sm text-red-600 font-medium flex items-center gap-1">
                                <AlertTriangle size={16} /> Report New
                            </button>
                        </div>
                        <div>
                            <IncidentItem
                                date="Mar 12, 2024"
                                title="Patient Admission Delay"
                                type="OPERATIONAL"
                                status="RESOLVED"
                            />
                            <IncidentItem
                                date="Mar 10, 2024"
                                title="Incomplete Medical Records"
                                type="COMPLIANCE"
                                status="OPEN"
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Policies */}
                <div>
                    <div className={styles.sectionCard}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>Mandatory Policies</h2>
                        </div>
                        <div>
                            {['Medical Ethics Code 2024', 'Patient Data Privacy (GDPR)', 'Anti-Bribery Policy', 'Platform Service Agreement'].map((policy, i) => (
                                <div key={i} className={styles.policyItem}>
                                    <div className="flex items-center gap-3">
                                        <FileText size={16} className="text-slate-400" />
                                        <span className={styles.policyName}>{policy}</span>
                                    </div>
                                    <CheckCircle size={18} className={styles.checkIcon} />
                                </div>
                            ))}
                            <div className={styles.policyItem}>
                                <div className="flex items-center gap-3">
                                    <ClipboardCheck size={16} className="text-slate-400" />
                                    <span className={styles.policyName}>Quarterly Audit Report</span>
                                </div>
                                <button className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">Submit</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Components
const SLAItem = ({ name, target, current, performance, status }: any) => (
    <div className={styles.slaItem}>
        <div style={{ flex: 1 }}>
            <div className={styles.slaName}>{name}</div>
            <div className={styles.slaTarget}>Target: {target} • Current: {current}</div>
        </div>
        <div className={styles.slaBarContainer}>
            <div className={styles.slaBar}>
                <div
                    className={styles.slaFill}
                    style={{
                        width: `${performance}%`,
                        backgroundColor: status === 'GOOD' ? '#22c55e' : status === 'POOR' ? '#ef4444' : '#f59e0b'
                    }}
                />
            </div>
        </div>
        <span className={`text-xs font-bold ${status === 'GOOD' ? 'text-green-600' : 'text-red-600'}`}>
            {performance}%
        </span>
    </div>
);

const IncidentItem = ({ date, title, type, status }: any) => (
    <div className={styles.incidentItem} style={{ borderLeftColor: status === 'OPEN' ? '#ef4444' : '#22c55e' }}>
        <div className="flex justify-between items-start">
            <div>
                <div className={styles.incidentDate}>{date} • {type}</div>
                <div className={styles.incidentTitle}>{title}</div>
            </div>
            <div className={`${styles.incidentStatus} ${styles['status' + status]}`}>
                {status}
            </div>
        </div>
    </div>
);

// Icons
const ClockSvg = () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute right-4 top-4 opacity-50"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);
const StarSvg = () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute right-4 top-4 opacity-50"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
);
