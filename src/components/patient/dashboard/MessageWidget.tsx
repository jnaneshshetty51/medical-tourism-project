'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, User } from 'lucide-react';
import EmptyState from '@/components/dashboard/EmptyState';

interface Message {
    id: string;
    content: string;
    createdAt: string;
    sender: {
        name: string;
        role: string;
    };
    isRead: boolean;
}

interface MessageWidgetProps {
    caseId?: string;
}

export default function MessageWidget({ caseId }: MessageWidgetProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!caseId) return;

        const fetchMessages = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/patient/messages?caseId=${caseId}`);
                if (res.ok) {
                    const data = await res.json();
                    // Get last 3 messages, reverse to show latest at top if needed, 
                    // but usually chat is bottom-up. For a widget, latest at top is better.
                    // API sorts ASC (oldest first). We want latest first for the widget list.
                    const sorted = [...(data.messages || [])].reverse().slice(0, 3);
                    setMessages(sorted);
                }
            } catch (error) {
                console.error('Error fetching messages:', error);
                setError('Failed to load messages');
            } finally {
                setLoading(false);
            }
        };

        fetchMessages();
    }, [caseId]);

    if (!caseId) {
        return (
            <div className="bg-white rounded-lg shadow p-6 h-full flex items-center justify-center">
                <EmptyState
                    icon={<MessageSquare size={32} className="text-gray-400" />}
                    title="No Case Selected"
                    description="Select a case from your dashboard to view messages and communicate with your care team."
                    variant="info"
                />
            </div>
        );
    }

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow p-6 h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    Recent Messages
                </h3>
                <a href={`/patient/messages?caseId=${caseId}`} className="text-sm text-blue-600 hover:underline">Go to Chat</a>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-4">
                        <EmptyState
                            icon={<MessageSquare size={32} className="text-gray-400" />}
                            title="No Messages Yet"
                            description="Messages from your care team will appear here. You can send messages directly from your case detail page to ask questions or provide updates."
                            action={{
                                label: "Go to Case",
                                href: `/patient/cases/${caseId}`,
                                icon: <MessageSquare size={16} />,
                            }}
                            variant="info"
                        />
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div key={msg.id} className="flex gap-3 items-start p-2 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-blue-600">
                                    {msg.sender.name ? msg.sender.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-baseline mb-0.5">
                                    <span className="text-xs font-semibold text-gray-900 truncate">
                                        {msg.sender.name || 'Unknown'}
                                    </span>
                                    <span className="text-[10px] text-gray-400">
                                        {new Date(msg.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                                    {msg.content || 'Attachment'}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
