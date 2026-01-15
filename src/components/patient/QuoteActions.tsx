'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, Edit, Download, MessageSquare, DollarSign, Star } from 'lucide-react';
import styles from './QuoteActions.module.css';

interface QuoteActionsProps {
    quoteId: string;
    status?: string;
    isPreferred?: boolean;
    isAlternative?: boolean;
    onAccept?: () => void;
    onReject?: (reason?: string) => void;
    onRequestRevision?: (reason?: string) => void;
    onNegotiate?: (reason?: string, amount?: string) => void;
    onSelectAsPreferred?: () => void;
    onSelectAsAlternative?: () => void;
    onDownloadPDF?: () => void;
    onAskQuestion?: () => void;
}

export default function QuoteActions({
    quoteId,
    status = 'PENDING',
    isPreferred = false,
    isAlternative = false,
    onAccept,
    onReject,
    onRequestRevision,
    onNegotiate,
    onSelectAsPreferred,
    onSelectAsAlternative,
    onDownloadPDF,
    onAskQuestion,
}: QuoteActionsProps) {
    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showRevisionModal, setShowRevisionModal] = useState(false);
    const [showNegotiateModal, setShowNegotiateModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [revisionReason, setRevisionReason] = useState('');
    const [negotiateReason, setNegotiateReason] = useState('');
    const [negotiateAmount, setNegotiateAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handleInitiatePayment = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/initiate-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'booking_advance',
                    label: 'Booking Advance Payment',
                }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                // Redirect to payments page or open payment modal
                window.location.href = `/patient/payments?paymentId=${data.payment.id}`;
            } else {
                alert(data.error || 'Failed to initiate payment');
            }
        } catch (error) {
            console.error('Error initiating payment:', error);
            alert('Failed to initiate payment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async () => {
        if (!onAccept) return;
        setLoading(true);
        try {
            await onAccept();
            setShowAcceptModal(false);
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async () => {
        if (!onReject) return;
        setLoading(true);
        try {
            await onReject(rejectReason);
            setShowRejectModal(false);
            setRejectReason('');
        } finally {
            setLoading(false);
        }
    };

    const handleRequestRevision = async () => {
        if (!revisionReason.trim()) {
            alert('Please provide a reason for the revision request');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/request-revision`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: revisionReason }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                if (onRequestRevision) {
                    await onRequestRevision(revisionReason);
                }
                setShowRevisionModal(false);
                setRevisionReason('');
                alert(data.message || 'Revision request submitted successfully!');
                // Reload the page to reflect changes
                window.location.reload();
            } else {
                alert(data.error || 'Failed to submit revision request');
            }
        } catch (error) {
            console.error('Error requesting revision:', error);
            alert('Failed to submit revision request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleNegotiate = async () => {
        if (!negotiateReason.trim()) {
            alert('Please provide a reason for the negotiation request');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/negotiate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reason: negotiateReason,
                    requestedAmount: negotiateAmount ? parseFloat(negotiateAmount) : undefined,
                }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                if (onNegotiate) {
                    await onNegotiate(negotiateReason, negotiateAmount);
                }
                setShowNegotiateModal(false);
                setNegotiateReason('');
                setNegotiateAmount('');
                alert(data.message || 'Negotiation request submitted successfully!');
                // Reload the page to reflect changes
                window.location.reload();
            } else {
                alert(data.error || 'Failed to submit negotiation request');
            }
        } catch (error) {
            console.error('Error requesting negotiation:', error);
            alert('Failed to submit negotiation request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (status === 'ACCEPTED') {
        return (
            <div className={styles.container}>
                <div className={styles.accepted}>
                    <CheckCircle className={styles.icon} />
                    <span>Quote Accepted</span>
                </div>
                <div className={styles.actions}>
                    <button
                        onClick={handleInitiatePayment}
                        className={`${styles.button} ${styles.acceptButton}`}
                        disabled={loading}
                    >
                        <DollarSign className={styles.buttonIcon} />
                        Pay Now
                    </button>
                    {onDownloadPDF && (
                        <button
                            onClick={onDownloadPDF}
                            className={styles.button}
                            disabled={loading}
                        >
                            <Download className={styles.buttonIcon} />
                            Download PDF
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (status === 'REJECTED') {
        return (
            <div className={styles.container}>
                <div className={styles.rejected}>
                    <XCircle className={styles.icon} />
                    <span>Quote Rejected</span>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className={styles.container}>
                {(isPreferred || isAlternative) && (
                    <div className={styles.selectionBadge}>
                        {isPreferred && (
                            <span className={styles.preferredBadge}>
                                <Star className={styles.badgeIcon} />
                                Preferred Quote
                            </span>
                        )}
                        {isAlternative && !isPreferred && (
                            <span className={styles.alternativeBadge}>
                                Alternative Option
                            </span>
                        )}
                    </div>
                )}
                <div className={styles.actions}>
                    <button
                        onClick={() => setShowAcceptModal(true)}
                        className={`${styles.button} ${styles.acceptButton} ${styles.primaryAction}`}
                        disabled={loading}
                    >
                        <CheckCircle className={styles.buttonIcon} />
                        Accept Quote
                    </button>
                    {onSelectAsPreferred && !isPreferred && (
                        <button
                            onClick={onSelectAsPreferred}
                            className={`${styles.button} ${styles.selectButton}`}
                            disabled={loading}
                        >
                            <Star className={styles.buttonIcon} />
                            Mark as Preferred
                        </button>
                    )}
                    {onSelectAsAlternative && !isAlternative && !isPreferred && (
                        <button
                            onClick={onSelectAsAlternative}
                            className={`${styles.button} ${styles.alternativeButton}`}
                            disabled={loading}
                        >
                            Mark as Alternative
                        </button>
                    )}
                    <button
                        onClick={() => setShowRejectModal(true)}
                        className={`${styles.button} ${styles.rejectButton}`}
                        disabled={loading}
                    >
                        <XCircle className={styles.buttonIcon} />
                        Reject
                    </button>
                    <button
                        onClick={() => setShowRevisionModal(true)}
                        className={`${styles.button} ${styles.revisionButton}`}
                        disabled={loading}
                    >
                        <Edit className={styles.buttonIcon} />
                        Request Revision
                    </button>
                    {onNegotiate && (
                        <button
                            onClick={() => setShowNegotiateModal(true)}
                            className={`${styles.button} ${styles.negotiateButton}`}
                            disabled={loading}
                        >
                            <DollarSign className={styles.buttonIcon} />
                            Negotiate Price
                        </button>
                    )}
                    {onDownloadPDF && (
                        <button
                            onClick={onDownloadPDF}
                            className={`${styles.button} ${styles.downloadButton}`}
                            disabled={loading}
                        >
                            <Download className={styles.buttonIcon} />
                            Download PDF
                        </button>
                    )}
                    {onAskQuestion && (
                        <button
                            onClick={onAskQuestion}
                            className={`${styles.button} ${styles.questionButton}`}
                            disabled={loading}
                        >
                            <MessageSquare className={styles.buttonIcon} />
                            Ask Question
                        </button>
                    )}
                </div>
            </div>

            {/* Accept Confirmation Modal */}
            {showAcceptModal && (
                <div className={styles.modalOverlay} onClick={() => setShowAcceptModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <CheckCircle className={styles.modalIcon} style={{ color: '#10b981' }} />
                            <h3>Accept This Quote?</h3>
                        </div>
                        <div className={styles.modalContent}>
                            <p>By accepting this quote, you are:</p>
                            <ul className={styles.acceptList}>
                                <li>Confirming your interest in this treatment option</li>
                                <li>Agreeing to proceed with the booking process</li>
                                <li>Committing to make the required payment</li>
                            </ul>
                            <div className={styles.warningBox}>
                                <strong>Next Steps:</strong> After accepting, you'll be redirected to complete your booking payment.
                            </div>
                        </div>
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => setShowAcceptModal(false)}
                                className={styles.cancelButton}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAccept}
                                className={`${styles.confirmButton} ${styles.acceptConfirmButton}`}
                                disabled={loading}
                            >
                                {loading ? 'Accepting...' : 'Yes, Accept Quote'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && (
                <div className={styles.modalOverlay} onClick={() => setShowRejectModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <XCircle className={styles.modalIcon} style={{ color: '#ef4444' }} />
                            <h3>Reject This Quote?</h3>
                        </div>
                        <div className={styles.modalContent}>
                            <p>Are you sure you want to reject this quote? This action will notify the hospital and our team.</p>
                            <p>Please provide a reason for rejecting this quote (optional but helpful):</p>
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="E.g., Price is too high, dates don't work, found another option..."
                                className={styles.textarea}
                                rows={4}
                            />
                        </div>
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRejectReason('');
                                }}
                                className={styles.cancelButton}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                className={styles.confirmButton}
                                disabled={loading}
                            >
                                {loading ? 'Rejecting...' : 'Reject Quote'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Revision Request Modal */}
            {showRevisionModal && (
                <div className={styles.modalOverlay} onClick={() => setShowRevisionModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3>Request Quote Revision</h3>
                        <p>Please describe what changes you would like to the quote:</p>
                        <textarea
                            value={revisionReason}
                            onChange={(e) => setRevisionReason(e.target.value)}
                            placeholder="E.g., I would like to change the room type to a private room, or I need clarification on the inclusions..."
                            className={styles.textarea}
                            rows={4}
                            required
                        />
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => {
                                    setShowRevisionModal(false);
                                    setRevisionReason('');
                                }}
                                className={styles.cancelButton}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRequestRevision}
                                className={styles.confirmButton}
                                disabled={loading || !revisionReason.trim()}
                            >
                                {loading ? 'Sending...' : 'Request Revision'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Negotiation Modal */}
            {showNegotiateModal && (
                <div className={styles.modalOverlay} onClick={() => setShowNegotiateModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3>Request Price Negotiation</h3>
                        <p>Please provide details about the price adjustment you're requesting:</p>
                        <div className={styles.formGroup}>
                            <label>Requested Amount (Optional)</label>
                            <input
                                type="number"
                                value={negotiateAmount}
                                onChange={(e) => setNegotiateAmount(e.target.value)}
                                placeholder="Enter your preferred price"
                                className={styles.input}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Reason for Negotiation *</label>
                            <textarea
                                value={negotiateReason}
                                onChange={(e) => setNegotiateReason(e.target.value)}
                                placeholder="E.g., I found a similar quote at a lower price, or I would like to discuss payment terms..."
                                className={styles.textarea}
                                rows={4}
                                required
                            />
                        </div>
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => {
                                    setShowNegotiateModal(false);
                                    setNegotiateReason('');
                                    setNegotiateAmount('');
                                }}
                                className={styles.cancelButton}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleNegotiate}
                                className={styles.confirmButton}
                                disabled={loading || !negotiateReason.trim()}
                            >
                                {loading ? 'Sending...' : 'Request Negotiation'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

