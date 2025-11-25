'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import styles from './CaseComments.module.css';

interface Comment {
    id: string;
    content: string;
    authorId: string;
    createdAt: string;
    case?: {
        patient?: {
            user?: {
                id: string;
                name: string;
            };
        };
    };
}

interface CaseCommentsProps {
    caseId: string;
    comments: Comment[];
    currentUserId: string;
    onCommentAdded?: () => void;
}

export default function CaseComments({
    caseId,
    comments: initialComments,
    currentUserId,
    onCommentAdded,
}: CaseCommentsProps) {
    const [comments, setComments] = useState<Comment[]>(initialComments);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || loading) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/patient/cases/${caseId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newComment }),
            });

            if (res.ok) {
                const data = await res.json();
                setComments([data.note, ...comments]);
                setNewComment('');
                setShowForm(false);
                if (onCommentAdded) {
                    onCommentAdded();
                }
            } else {
                alert('Failed to add comment. Please try again.');
            }
        } catch (error) {
            console.error('Error adding comment:', error);
            alert('Failed to add comment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isPatientComment = (comment: Comment) => {
        return comment.authorId === currentUserId;
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3>
                    <MessageSquare className={styles.headerIcon} />
                    Comments & Questions ({comments.length})
                </h3>
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className={styles.addButton}
                    >
                        Add Comment
                    </button>
                )}
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className={styles.form}>
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Ask a question or add a comment..."
                        className={styles.textarea}
                        rows={4}
                        required
                    />
                    <div className={styles.formActions}>
                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setNewComment('');
                            }}
                            className={styles.cancelButton}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading || !newComment.trim()}
                        >
                            <Send className={styles.submitIcon} />
                            {loading ? 'Sending...' : 'Send'}
                        </button>
                    </div>
                </form>
            )}

            <div className={styles.commentsList}>
                {comments.length === 0 ? (
                    <div className={styles.empty}>
                        No comments yet. Be the first to ask a question or add a comment!
                    </div>
                ) : (
                    comments.map((comment) => (
                        <div
                            key={comment.id}
                            className={`${styles.comment} ${
                                isPatientComment(comment) ? styles.patientComment : styles.adminComment
                            }`}
                        >
                            <div className={styles.commentHeader}>
                                <span className={styles.author}>
                                    {isPatientComment(comment) ? 'You' : 'Case Manager'}
                                </span>
                                <span className={styles.date}>
                                    {new Date(comment.createdAt).toLocaleString()}
                                </span>
                            </div>
                            <div className={styles.commentContent}>{comment.content}</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

