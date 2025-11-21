'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from '../cases.module.css';
import FileUpload from '@/components/FileUpload';

export default function CaseDetailPage() {
    const params = useParams();
    const [caseData, setCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [saving, setSaving] = useState(false);

    const [medicalInfo, setMedicalInfo] = useState('');
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDate, setNewTaskDate] = useState('');

    const [hospitals, setHospitals] = useState<any[]>([]);
    const [quoteForm, setQuoteForm] = useState({
        hospitalId: '',
        procedureName: '',
        costMin: '',
        costMax: '',
        currency: 'USD',
        isRecommended: false
    });

    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        currency: 'USD',
        label: '',
        type: 'booking_advance',
        description: ''
    });

    useEffect(() => {
        if (params.id) {
            fetchCaseDetails();
            fetchHospitals();
        }
    }, [params.id]);

    const fetchHospitals = async () => {
        try {
            const res = await fetch('/api/admin/hospitals');
            const data = await res.json();
            setHospitals(data.hospitals || []);
        } catch (error) {
            console.error('Error fetching hospitals:', error);
        }
    };

    const fetchCaseDetails = async () => {
        try {
            const res = await fetch(`/api/admin/cases/${params.id}`);
            const data = await res.json();
            setCaseData(data.case);
            // Initialize medical info state
            if (data.case?.medicalInfo?.description) {
                setMedicalInfo(data.case.medicalInfo.description);
            }
        } catch (error) {
            console.error('Error fetching case details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        try {
            const res = await fetch(`/api/admin/cases/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const saveMedicalInfo = async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/medical`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: medicalInfo }),
            });
            if (res.ok) {
                fetchCaseDetails();
                alert('Medical info saved');
            }
        } catch (error) {
            console.error('Error saving medical info:', error);
        } finally {
            setSaving(false);
        }
    };

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskTitle) return;

        try {
            const res = await fetch(`/api/admin/cases/${params.id}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: newTaskTitle,
                    dueDate: newTaskDate,
                }),
            });
            if (res.ok) {
                setNewTaskTitle('');
                setNewTaskDate('');
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error adding task:', error);
        }
    };

    const toggleTask = async (taskId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'DONE' ? 'PENDING' : 'DONE';
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/tasks`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ taskId, status: newStatus }),
            });
            if (res.ok) {
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const generateQuote = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/quotes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quoteForm),
            });
            if (res.ok) {
                setQuoteForm({
                    hospitalId: '',
                    procedureName: '',
                    costMin: '',
                    costMax: '',
                    currency: 'USD',
                    isRecommended: false
                });
                fetchCaseDetails();
                alert('Quote generated successfully');
            }
        } catch (error) {
            console.error('Error generating quote:', error);
        }
    };

    const requestPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/payments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentForm),
            });
            if (res.ok) {
                setPaymentForm({
                    amount: '',
                    currency: 'USD',
                    label: '',
                    type: 'booking_advance',
                    description: ''
                });
                fetchCaseDetails();
                alert('Payment request created');
            }
        } catch (error) {
            console.error('Error requesting payment:', error);
        }
    };

    const simulatePayment = async (paymentId: string) => {
        if (!confirm('Simulate successful payment?')) return;
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/payments`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentId, status: 'SUCCESS' }),
            });
            if (res.ok) {
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error simulating payment:', error);
        }
    };

    if (loading) {
        return (
            <div className={styles.loading}>Loading case details...</div>
        );
    }

    if (!caseData) {
        return (
            <div className={styles.loading}>Case not found</div>
        );
    }

    return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.title}>
                        <h1>{caseData.patient?.name}</h1>
                        <p className={styles.subtitle}>
                            {caseData.treatmentType} • {caseData.destinationCity}
                        </p>
                    </div>
                    <div>
                        <select
                            value={caseData.status}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            className={styles.statusSelect}
                        >
                            <option value="NEW">New</option>
                            <option value="ACTIVE">Active</option>
                            <option value="QUOTE_SHARED">Quote Shared</option>
                            <option value="CLOSED">Closed</option>
                        </select>
                    </div>
                </div>

                <div className={styles.tabs}>
                    {['overview', 'medical', 'documents', 'notes', 'payments', 'tasks', 'quotes'].map((tab) => (
                        <button
                            key={tab}
                            className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                <div className={styles.content}>
                    {activeTab === 'overview' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Case Information</h3>
                            <div className={styles.grid}>
                                <div className={styles.field}>
                                    <span className={styles.label}>Case ID</span>
                                    <div className={styles.value}>{caseData.id}</div>
                                </div>
                                <div className={styles.field}>
                                    <span className={styles.label}>Created</span>
                                    <div className={styles.value}>{new Date(caseData.createdAt).toLocaleDateString()}</div>
                                </div>
                                <div className={styles.field}>
                                    <span className={styles.label}>Source</span>
                                    <div className={styles.value}>{caseData.source || 'Website'}</div>
                                </div>
                                <div className={styles.field}>
                                    <span className={styles.label}>Assigned Manager</span>
                                    <div className={styles.value}>{caseData.assignedTo?.name || 'Unassigned'}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'medical' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Medical Information</h3>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Medical Description / Notes</label>
                                <textarea
                                    className={styles.textarea}
                                    value={medicalInfo}
                                    onChange={(e) => setMedicalInfo(e.target.value)}
                                    placeholder="Enter medical details..."
                                />
                            </div>
                            <button
                                className={styles.saveBtn}
                                onClick={saveMedicalInfo}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    )}

                    {activeTab === 'documents' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Documents</h3>

                            <div style={{ marginBottom: '2rem' }}>
                                <FileUpload
                                    bucket="documents"
                                    onUploadComplete={async (url, fileName) => {
                                        // Save document to database
                                        try {
                                            const res = await fetch(`/api/admin/cases/${params.id}/documents`, {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({
                                                    name: fileName,
                                                    url: url,
                                                    type: 'document',
                                                }),
                                            });
                                            if (res.ok) {
                                                fetchCaseDetails(); // Refresh case data
                                            }
                                        } catch (error) {
                                            console.error('Error saving document:', error);
                                        }
                                    }}
                                    multiple={true}
                                />
                            </div>

                            <div className={styles.list}>
                                {caseData.documents?.map((doc: any, idx: number) => (
                                    <div key={idx} className={styles.listItem}>
                                        <div>
                                            <strong>{doc.name || `Document ${idx + 1}`}</strong>
                                            <div className={styles.itemMeta}>{doc.type || 'File'}</div>
                                        </div>
                                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className={styles.btn}>
                                            View
                                        </a>
                                    </div>
                                ))}
                                {(!caseData.documents || caseData.documents.length === 0) && (
                                    <p style={{ color: '#666', fontStyle: 'italic' }}>No documents uploaded yet.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'notes' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Activity & Notes</h3>
                            <div className={styles.list}>
                                {caseData.notes?.map((note: any) => (
                                    <div key={note.id} className={styles.listItem}>
                                        <div>{note.content}</div>
                                        <div className={styles.itemMeta}>
                                            {new Date(note.createdAt).toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                                {(!caseData.notes || caseData.notes.length === 0) && (
                                    <p>No notes yet.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'payments' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Payments</h3>

                            <form onSubmit={requestPayment} className={styles.addTaskForm} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', alignItems: 'end' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Label</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        placeholder="e.g. Booking Advance"
                                        value={paymentForm.label}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, label: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Amount (USD)</label>
                                    <input
                                        type="number"
                                        className={styles.input}
                                        placeholder="0.00"
                                        value={paymentForm.amount}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                        required
                                    />
                                </div>
                                <button type="submit" className={styles.saveBtn} style={{ marginBottom: '1rem' }}>
                                    Request Payment
                                </button>
                            </form>

                            <div className={styles.list} style={{ marginTop: '2rem' }}>
                                {caseData.payments?.map((payment: any) => (
                                    <div key={payment.id} className={styles.listItem}>
                                        <div>
                                            <strong>{payment.label}</strong> ({payment.type})
                                            <div className={styles.itemMeta}>Status: {payment.status}</div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div className={styles.value}>
                                                {payment.currency} {payment.amount}
                                            </div>
                                            {payment.status === 'PENDING' && (
                                                <button
                                                    className={styles.btn}
                                                    style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                                                    onClick={() => simulatePayment(payment.id)}
                                                >
                                                    Simulate Pay
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {(!caseData.payments || caseData.payments.length === 0) && (
                                    <p>No payments found.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'tasks' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Tasks</h3>

                            <form onSubmit={addTask} className={styles.addTaskForm}>
                                <input
                                    type="text"
                                    className={styles.input}
                                    placeholder="New task title..."
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    style={{ flex: 1 }}
                                />
                                <input
                                    type="date"
                                    className={styles.input}
                                    value={newTaskDate}
                                    onChange={(e) => setNewTaskDate(e.target.value)}
                                    style={{ width: 'auto' }}
                                />
                                <button type="submit" className={styles.saveBtn} disabled={!newTaskTitle}>
                                    Add Task
                                </button>
                            </form>

                            <div className={styles.list} style={{ marginTop: '1.5rem' }}>
                                {caseData.tasks?.map((task: any) => (
                                    <div key={task.id} className={styles.taskItem}>
                                        <input
                                            type="checkbox"
                                            className={styles.taskCheckbox}
                                            checked={task.status === 'DONE'}
                                            onChange={() => toggleTask(task.id, task.status)}
                                        />
                                        <div className={styles.taskContent}>
                                            <div className={`${styles.taskTitle} ${task.status === 'DONE' ? styles.completed : ''}`}>
                                                {task.title}
                                            </div>
                                            <div className={styles.itemMeta}>
                                                Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                                                {task.assignedTo && ` • Assigned to: ${task.assignedTo.name}`}
                                            </div>
                                        </div>
                                        <div className={styles.statusBadge}>{task.status}</div>
                                    </div>
                                ))}
                                {(!caseData.tasks || caseData.tasks.length === 0) && (
                                    <p>No tasks assigned.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'quotes' && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}>Quotes</h3>

                            <form onSubmit={generateQuote} className={styles.section} style={{ background: '#f8f9fa', marginBottom: '2rem' }}>
                                <h4 style={{ marginBottom: '1rem' }}>Generate New Quote</h4>
                                <div className={styles.grid}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Hospital</label>
                                        <select
                                            className={styles.input}
                                            value={quoteForm.hospitalId}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, hospitalId: e.target.value })}
                                            required
                                        >
                                            <option value="">Select Hospital</option>
                                            {hospitals.map(h => (
                                                <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Procedure Name</label>
                                        <input
                                            type="text"
                                            className={styles.input}
                                            value={quoteForm.procedureName}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, procedureName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Min Cost (USD)</label>
                                        <input
                                            type="number"
                                            className={styles.input}
                                            value={quoteForm.costMin}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, costMin: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Max Cost (USD)</label>
                                        <input
                                            type="number"
                                            className={styles.input}
                                            value={quoteForm.costMax}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, costMax: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <button type="submit" className={styles.saveBtn} style={{ marginTop: '1rem' }}>
                                    Generate Quote
                                </button>
                            </form>

                            <div className={styles.list}>
                                {caseData.quotes?.map((quote: any) => (
                                    <div key={quote.id} className={styles.listItem}>
                                        <div>
                                            <strong>{quote.procedureName}</strong> at {quote.hospital?.name}
                                            <div className={styles.itemMeta}>
                                                {quote.currency} {quote.costMin} - {quote.costMax}
                                            </div>
                                        </div>
                                        {quote.isRecommended && <span>⭐ Recommended</span>}
                                    </div>
                                ))}
                                {(!caseData.quotes || caseData.quotes.length === 0) && (
                                    <p>No quotes generated.</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
    );
}
