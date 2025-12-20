'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { Send, Paperclip, User, Building2, Stethoscope, MessageSquare } from 'lucide-react';
import styles from './AdminMessaging.module.css';

interface Message {
    id: string;
    content: string;
    senderId: string;
    sender: {
        id: string;
        name: string;
        email: string;
        role: string;
    };
    createdAt: string;
    isRead: boolean;
    type?: string;
    attachments?: any;
}

interface AdminMessagingProps {
    recipientId?: string;
    recipientType?: 'PATIENT' | 'HOSPITAL' | 'DOCTOR';
    recipientName?: string;
    caseId?: string;
    hospitalId?: string;
    doctorId?: string;
    onMessageSent?: () => void;
}

export default function AdminMessaging({
    recipientId,
    recipientType,
    recipientName,
    caseId,
    hospitalId,
    doctorId,
    onMessageSent,
}: AdminMessagingProps) {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (recipientId || hospitalId || doctorId) {
            fetchMessages();
        }
    }, [recipientId, hospitalId, doctorId, caseId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchMessages = async () => {
        setLoading(true);
        setError(null);

        try {
            let url = '';
            if (doctorId) {
                url = `/api/admin/messages/doctors/${doctorId}${caseId ? `?caseId=${caseId}` : ''}`;
            } else if (hospitalId) {
                url = `/api/admin/messages/hospitals/${hospitalId}${caseId ? `?caseId=${caseId}` : ''}`;
            } else if (recipientId) {
                url = `/api/admin/messages/${recipientId}${caseId ? `?caseId=${caseId}` : ''}`;
            } else {
                setLoading(false);
                return;
            }

            const res = await fetch(url);
            if (!res.ok) {
                throw new Error('Failed to fetch messages');
            }

            const data = await res.json();
            setMessages(data.messages || []);
        } catch (err) {
            console.error('Error fetching messages:', err);
            setError('Failed to load messages');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim() || sending) return;

        setSending(true);
        setError(null);

        try {
            let url = '';
            let body: any = {
                content: inputMessage.trim(),
                caseId: caseId || undefined,
            };

            if (doctorId) {
                url = `/api/admin/messages/doctors/${doctorId}`;
            } else if (hospitalId) {
                url = `/api/admin/messages/hospitals/${hospitalId}`;
                body.recipientUserId = recipientId; // Optional: specific hospital user
            } else if (recipientId) {
                url = `/api/admin/messages/${recipientId}`;
            } else {
                // Fallback: use general admin messages endpoint
                url = '/api/admin/messages';
                body.recipientId = recipientId;
                body.recipientType = recipientType;
            }

            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to send message');
            }

            const data = await res.json();
            setMessages((prev) => [...prev, data.message]);
            setInputMessage('');
            onMessageSent?.();
        } catch (err) {
            console.error('Error sending message:', err);
            setError(err instanceof Error ? err.message : 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const getRecipientIcon = () => {
        switch (recipientType) {
            case 'HOSPITAL':
                return <Building2 size={20} />;
            case 'DOCTOR':
                return <Stethoscope size={20} />;
            default:
                return <User size={20} />;
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading messages...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    {getRecipientIcon()}
                    <div>
                        <h3 className={styles.recipientName}>
                            {recipientName || 'Recipient'}
                        </h3>
                        <p className={styles.recipientType}>
                            {recipientType || 'User'}
                        </p>
                    </div>
                </div>
                {caseId && (
                    <div className={styles.caseBadge}>
                        Case: {caseId.slice(0, 8)}
                    </div>
                )}
            </div>

            {/* Error Message */}
            {error && (
                <div className={styles.error}>
                    {error}
                </div>
            )}

            {/* Messages */}
            <div className={styles.messages}>
                {messages.length === 0 ? (
                    <div className={styles.emptyState}>
                        <MessageSquare size={32} className={styles.emptyIcon} />
                        <p>No messages yet</p>
                        <p className={styles.emptySubtext}>
                            Start a conversation by sending a message below.
                        </p>
                    </div>
                ) : (
                    messages.map((message) => {
                        const isAdmin = message.senderId === session?.user?.id;
                        return (
                            <div
                                key={message.id}
                                className={`${styles.message} ${isAdmin ? styles.messageSent : styles.messageReceived}`}
                            >
                                <div className={styles.messageHeader}>
                                    <span className={styles.senderName}>
                                        {message.sender.name || message.sender.email}
                                    </span>
                                    <span className={styles.messageTime}>
                                        {new Date(message.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <div className={styles.messageContent}>
                                    {message.content}
                                </div>
                                {message.attachments && (
                                    <div className={styles.attachments}>
                                        {JSON.parse(message.attachments).map(
                                            (att: any, idx: number) => (
                                                <a
                                                    key={idx}
                                                    href={att.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={styles.attachmentLink}
                                                >
                                                    <Paperclip size={14} />
                                                    {att.name}
                                                </a>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className={styles.inputForm}>
                <div className={styles.inputWrapper}>
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Type your message..."
                        className={styles.input}
                        disabled={sending}
                    />
                    <button
                        type="submit"
                        className={styles.sendButton}
                        disabled={!inputMessage.trim() || sending}
                    >
                        {sending ? (
                            'Sending...'
                        ) : (
                            <>
                                <Send size={18} />
                                Send
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

