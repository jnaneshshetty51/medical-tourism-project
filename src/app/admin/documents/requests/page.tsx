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
  case: {
    id: string;
    patient: {
      name: string;
      email: string;
    };
  };
  requestedBy: string;
  requestedFrom: string;
  createdAt: string;
}

export default function AdminDocumentRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    documentType: '',
  });

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.documentType) params.append('documentType', filters.documentType);

      const response = await fetch(`/api/admin/documents/requests?${params}`);
      const data = await response.json();

      if (response.ok) {
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching document requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return styles.urgent;
      case 'HIGH':
        return styles.high;
      case 'NORMAL':
        return styles.normal;
      default:
        return styles.low;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FULFILLED':
        return styles.fulfilled;
      case 'APPROVED':
        return styles.approved;
      case 'PENDING':
        return styles.pending;
      case 'REJECTED':
        return styles.rejected;
      default:
        return styles.inProgress;
    }
  };

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntil = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return daysUntil > 0 && daysUntil <= 30;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Document Requests</h1>
          <p className={styles.subtitle}>Platform-wide document request management</p>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Status</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="FULFILLED">Fulfilled</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Priority</label>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Document Type</label>
          <select
            value={filters.documentType}
            onChange={(e) => setFilters({ ...filters, documentType: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="LAB_REPORT">Lab Report</option>
            <option value="PRESCRIPTION">Prescription</option>
            <option value="ID_PROOF">ID Proof</option>
            <option value="MEDICAL_CERTIFICATE">Medical Certificate</option>
            <option value="INSURANCE_DOCUMENT">Insurance Document</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading document requests...</div>
      ) : (
        <div className={styles.requestsTable}>
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Document Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Approval</th>
                <th>Expiry</th>
                <th>Reminders</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <div className={styles.patientInfo}>
                      <div className={styles.patientName}>{request.case.patient.name}</div>
                      <div className={styles.patientEmail}>{request.case.patient.email}</div>
                    </div>
                  </td>
                  <td>
                    <div className={styles.documentType}>{request.documentType}</div>
                    {request.description && (
                      <div className={styles.description}>{request.description}</div>
                    )}
                  </td>
                  <td>
                    <span className={`${styles.priorityBadge} ${getPriorityColor(request.priority)}`}>
                      {request.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>
                    {request.approvalStatus && (
                      <span className={styles.approvalStatus}>{request.approvalStatus}</span>
                    )}
                  </td>
                  <td>
                    {request.expiryDate ? (
                      <div>
                        <div>{new Date(request.expiryDate).toLocaleDateString()}</div>
                        {isExpiringSoon(request.expiryDate) && (
                          <span className={styles.expiringBadge}>⚠️ Expiring Soon</span>
                        )}
                      </div>
                    ) : (
                      <span className={styles.noExpiry}>—</span>
                    )}
                  </td>
                  <td>
                    <span className={styles.reminderCount}>{request.reminderCount}</span>
                  </td>
                  <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className={styles.viewButton}
                      onClick={() => router.push(`/admin/cases/${request.case.id}`)}
                    >
                      View Case
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && requests.length === 0 && (
        <div className={styles.empty}>
          <p>No document requests found</p>
        </div>
      )}
    </div>
  );
}

