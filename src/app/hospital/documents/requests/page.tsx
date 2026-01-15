'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './requests.module.css';

interface DocumentRequest {
  id: string;
  documentType: string;
  description?: string;
  priority: string;
  status: string;
  approvalStatus?: string;
  verificationStatus?: string;
  expiryDate?: string;
  reminderCount: number;
  lastReminderSent?: string;
  isExpiring: boolean;
  isOverdue: boolean;
  case: {
    id: string;
    patient: {
      name: string;
      email: string;
    };
  };
  createdAt: string;
}

interface Checklist {
  id: string;
  name: string;
  treatmentType?: string;
  items: Array<{
    documentType: string;
    required: boolean;
    priority: string;
    description?: string;
  }>;
  usageCount: number;
}

export default function DocumentRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'requests' | 'checklists'>('requests');
  const [filter, setFilter] = useState({ status: '', priority: '' });

  // Request form
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    caseId: '',
    documentType: 'MEDICAL_HISTORY',
    description: '',
    priority: 'NORMAL',
    expiryDate: '',
  });

  // Batch request form
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState('');

  // Checklist form
  const [showChecklistForm, setShowChecklistForm] = useState(false);
  const [checklistForm, setChecklistForm] = useState({
    name: '',
    treatmentType: '',
    items: [{ documentType: '', required: true, priority: 'NORMAL', description: '' }],
  });

  const documentTypes = [
    'MEDICAL_HISTORY',
    'LAB_REPORT',
    'PRESCRIPTION',
    'ID_PROOF',
    'PASSPORT',
    'VISA',
    'INSURANCE_CARD',
    'MEDICAL_CERTIFICATE',
    'CONSENT_FORM',
    'OTHER',
  ];

  useEffect(() => {
    fetchRequests();
    fetchChecklists();
  }, [filter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.priority) params.append('priority', filter.priority);

      const response = await fetch(`/api/hospital/documents/requests?${params}`);
      const data = await response.json();

      if (response.ok) {
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChecklists = async () => {
    try {
      const response = await fetch('/api/hospital/documents/checklists');
      const data = await response.json();

      if (response.ok) {
        setChecklists(data.checklists || []);
      }
    } catch (error) {
      console.error('Error fetching checklists:', error);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/hospital/documents/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...requestForm, single: true }),
      });

      if (response.ok) {
        alert('Document request created!');
        setShowRequestForm(false);
        fetchRequests();
      }
    } catch (error) {
      console.error('Error creating request:', error);
    }
  };

  const handleSendReminder = async (requestId: string) => {
    try {
      const response = await fetch(
        `/api/hospital/documents/requests/${requestId}/remind`,
        { method: 'POST' }
      );

      if (response.ok) {
        alert('Reminder sent!');
        fetchRequests();
      }
    } catch (error) {
      console.error('Error sending reminder:', error);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      const response = await fetch(`/api/hospital/documents/requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvalStatus: 'APPROVED' }),
      });

      if (response.ok) {
        alert('Document approved!');
        fetchRequests();
      }
    } catch (error) {
      console.error('Error approving:', error);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
  const overdueCount = requests.filter((r) => r.isOverdue).length;
  const expiringCount = requests.filter((r) => r.isExpiring).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Document Requests</h1>
          <p className={styles.subtitle}>
            Manage patient document collection and verification
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            className={styles.addButton}
            onClick={() => setShowRequestForm(!showRequestForm)}
          >
            {showRequestForm ? 'Cancel' : '+ Request Document'}
          </button>
          <button
            className={styles.batchButton}
            onClick={() => setShowBatchForm(!showBatchForm)}
          >
            📋 Batch Request
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{requests.length}</div>
          <div className={styles.statLabel}>Total Requests</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.warning}`}>{pendingCount}</div>
          <div className={styles.statLabel}>Pending</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.danger}`}>{overdueCount}</div>
          <div className={styles.statLabel}>Overdue</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.info}`}>{expiringCount}</div>
          <div className={styles.statLabel}>Expiring Soon</div>
        </div>
      </div>

      {/* Request Form */}
      {showRequestForm && (
        <form onSubmit={handleCreateRequest} className={styles.form}>
          <h2>Request Document</h2>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Case ID *</label>
              <input
                type="text"
                value={requestForm.caseId}
                onChange={(e) =>
                  setRequestForm({ ...requestForm, caseId: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Document Type *</label>
              <select
                value={requestForm.documentType}
                onChange={(e) =>
                  setRequestForm({ ...requestForm, documentType: e.target.value })
                }
              >
                {documentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Priority</label>
              <select
                value={requestForm.priority}
                onChange={(e) =>
                  setRequestForm({ ...requestForm, priority: e.target.value })
                }
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Expiry Date (optional)</label>
              <input
                type="date"
                value={requestForm.expiryDate}
                onChange={(e) =>
                  setRequestForm({ ...requestForm, expiryDate: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
              <label>Description</label>
              <textarea
                value={requestForm.description}
                onChange={(e) =>
                  setRequestForm({ ...requestForm, description: e.target.value })
                }
                rows={3}
                placeholder="Additional details about the document needed..."
              />
            </div>
          </div>

          <button type="submit" className={styles.submitButton}>
            Send Request
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'requests' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          📄 Document Requests
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'checklists' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('checklists')}
        >
          📋 Checklists
        </button>
      </div>

      {/* Requests Tab */}
      {activeTab === 'requests' && (
        <div className={styles.content}>
          {/* Filters */}
          <div className={styles.filters}>
            <div className={styles.filterGroup}>
              <label>Status</label>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              >
                <option value="">All</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="FULFILLED">Fulfilled</option>
                <option value="APPROVED">Approved</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label>Priority</label>
              <select
                value={filter.priority}
                onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
              >
                <option value="">All</option>
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {/* Requests List */}
          <div className={styles.requestsList}>
            {requests.map((req) => (
              <div key={req.id} className={styles.requestCard}>
                <div className={styles.requestHeader}>
                  <div>
                    <h3>{req.documentType}</h3>
                    <div className={styles.patientName}>
                      {req.case.patient.name}
                    </div>
                  </div>
                  <div className={styles.badges}>
                    <span
                      className={`${styles.priorityBadge} ${
                        styles[req.priority.toLowerCase()]
                      }`}
                    >
                      {req.priority}
                    </span>
                    <span
                      className={`${styles.statusBadge} ${
                        styles[req.status.toLowerCase()]
                      }`}
                    >
                      {req.status}
                    </span>
                    {req.isOverdue && (
                      <span className={styles.overdueBadge}>⚠️ Overdue</span>
                    )}
                    {req.isExpiring && (
                      <span className={styles.expiringBadge}>⏰ Expiring</span>
                    )}
                  </div>
                </div>

                {req.description && (
                  <div className={styles.requestDescription}>{req.description}</div>
                )}

                <div className={styles.requestFooter}>
                  <div className={styles.requestInfo}>
                    Reminders sent: {req.reminderCount}
                  </div>
                  <div className={styles.requestActions}>
                    {req.status === 'PENDING' && (
                      <button
                        className={styles.reminderButton}
                        onClick={() => handleSendReminder(req.id)}
                      >
                        📤 Send Reminder
                      </button>
                    )}
                    {req.status === 'FULFILLED' && req.approvalStatus === 'PENDING' && (
                      <button
                        className={styles.approveButton}
                        onClick={() => handleApprove(req.id)}
                      >
                        ✓ Approve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {requests.length === 0 && (
              <div className={styles.empty}>
                <p>No document requests</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checklists Tab */}
      {activeTab === 'checklists' && (
        <div className={styles.content}>
          <div className={styles.sectionHeader}>
            <h2>Document Checklists</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowChecklistForm(!showChecklistForm)}
            >
              {showChecklistForm ? 'Cancel' : '+ Create Checklist'}
            </button>
          </div>

          <div className={styles.checklistsGrid}>
            {checklists.map((checklist) => (
              <div key={checklist.id} className={styles.checklistCard}>
                <h3>{checklist.name}</h3>
                {checklist.treatmentType && (
                  <div className={styles.checklistTreatment}>
                    {checklist.treatmentType}
                  </div>
                )}
                <div className={styles.checklistItems}>
                  {checklist.items.slice(0, 3).map((item, i) => (
                    <div key={i} className={styles.checklistItem}>
                      {item.required ? '✓' : '○'} {item.documentType}
                    </div>
                  ))}
                  {checklist.items.length > 3 && (
                    <div className={styles.checklistMore}>
                      +{checklist.items.length - 3} more items
                    </div>
                  )}
                </div>
                <div className={styles.checklistUsage}>
                  Used: {checklist.usageCount} times
                </div>
                <button
                  className={styles.useChecklistButton}
                  onClick={() => {
                    setSelectedChecklist(checklist.id);
                    setShowBatchForm(true);
                  }}
                >
                  Use Checklist
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

