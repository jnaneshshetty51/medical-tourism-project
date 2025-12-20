'use client';

import { useState } from 'react';
import { MessageCircle, X, Send, HelpCircle, FileText, Phone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import styles from './HelpButton.module.css';

interface HelpButtonProps {
    caseId?: string;
    caseTitle?: string;
}

export default function HelpButton({ caseId, caseTitle }: HelpButtonProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const router = useRouter();
    const { data: session } = useSession();

    const handleSendMessage = async () => {
        if (!message.trim()) return;

        setSending(true);
        try {
            if (caseId && session) {
                // Send in-app message if we have a case
                const res = await fetch('/api/patient/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        caseId,
                        content: message.trim(),
                    }),
                });

                if (res.ok) {
                    setMessage('');
                    setIsOpen(false);
                    // Navigate to messages page to see the conversation
                    router.push(`/patient/messages?caseId=${caseId}`);
                } else {
                    alert('Failed to send message. Please try again.');
                }
            } else {
                // If no case, create a general support message
                const res = await fetch('/api/patient/messages/support', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        content: message.trim(),
                        subject: 'General Support Request',
                    }),
                });

                if (res.ok) {
                    setMessage('');
                    setIsOpen(false);
                    router.push('/patient/messages');
                } else {
                    alert('Failed to send message. Please try again.');
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const quickActions = [
        {
            label: 'I need help with my case',
            message: 'Hello! I need help with my case. Can someone assist me?',
            icon: <FileText size={16} />,
        },
        {
            label: 'I\'m confused about next steps',
            message: 'I\'m confused about what to do next. Can you guide me?',
            icon: <HelpCircle size={16} />,
        },
        {
            label: 'I have a question about payment',
            message: 'I have a question about payment. Can you help?',
            icon: <Phone size={16} />,
        },
        {
            label: 'I need to update my information',
            message: 'I need to update my information. How can I do that?',
            icon: <FileText size={16} />,
        },
    ];

    return (
        <>
            {/* Floating Help Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={styles.helpButton}
                aria-label="Get Help"
                title="Need help? Message Admin"
            >
                <MessageCircle size={24} />
                <span className={styles.helpBadge}>?</span>
            </button>

            {/* Help Modal */}
            {isOpen && (
                <div className={styles.modalOverlay} onClick={() => setIsOpen(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <div className={styles.modalHeaderContent}>
                                <MessageCircle className={styles.modalIcon} />
                                <div>
                                    <h3 className={styles.modalTitle}>Need Help?</h3>
                                    <p className={styles.modalSubtitle}>
                                        Message our support team. We're here to help!
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className={styles.closeButton}
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {caseTitle && (
                            <div className={styles.caseInfo}>
                                <strong>Case:</strong> {caseTitle}
                            </div>
                        )}

                        <div className={styles.modalContent}>
                            <div className={styles.quickActions}>
                                <p className={styles.quickActionsLabel}>Quick Actions:</p>
                                <div className={styles.quickActionsGrid}>
                                    {quickActions.map((action, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setMessage(action.message)}
                                            className={styles.quickActionButton}
                                        >
                                            {action.icon}
                                            <span>{action.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.messageSection}>
                                <label className={styles.label}>
                                    Your Message
                                </label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Describe what you need help with..."
                                    className={styles.textarea}
                                    rows={5}
                                    disabled={sending}
                                />
                            </div>
                        </div>

                        <div className={styles.modalActions}>
                            <button
                                onClick={() => setIsOpen(false)}
                                className={styles.cancelButton}
                                disabled={sending}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSendMessage}
                                className={styles.sendButton}
                                disabled={!message.trim() || sending}
                            >
                                {sending ? (
                                    <>
                                        <div className={styles.spinner}></div>
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Send Message
                                    </>
                                )}
                            </button>
                        </div>

                        <div className={styles.footerNote}>
                            <p>
                                💡 <strong>Tip:</strong> You can also visit the{' '}
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        router.push('/patient/messages');
                                    }}
                                    className={styles.linkButton}
                                >
                                    Messages page
                                </button>
                                {' '}to view all conversations.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

