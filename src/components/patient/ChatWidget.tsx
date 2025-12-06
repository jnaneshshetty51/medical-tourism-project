'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, User, Paperclip, Search, Mic, Video, MessageCircle, X, FileText, Image as ImageIcon, File, Play, Download, Reply, Volume2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { VoiceRecorder } from './VoiceRecorder';

interface Message {
    id: string;
    content: string;
    sender: {
        name: string | null;
        role: string;
        email?: string | null;
    };
    createdAt: string;
    isRead?: boolean;
    type?: string;
    attachments?: string | null;
    voiceUrl?: string | null;
    voiceDuration?: number | null;
    videoCallLink?: string | null;
    videoCallProvider?: string | null;
    parentId?: string | null;
    parent?: Message | null;
    replies?: Message[];
    sentViaWhatsApp?: boolean;
}

interface ChatWidgetProps {
    caseId: string;
    currentUserEmail?: string | null;
}

export function ChatWidget({ caseId, currentUserEmail }: ChatWidgetProps) {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearch, setShowSearch] = useState(false);
    const [searchResults, setSearchResults] = useState<Message[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);
    const [showVideoCallModal, setShowVideoCallModal] = useState(false);
    const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
    const [isRecordingVoice, setIsRecordingVoice] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const audioRefs = useRef<Map<string, HTMLAudioElement>>(new Map());
    const eventSourceRef = useRef<EventSource | null>(null);

    const fetchMessages = useCallback(async () => {
        try {
            const res = await fetch(`/api/patient/messages?caseId=${caseId}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    }, [caseId]);

    // Set up Server-Sent Events for real-time updates
    useEffect(() => {
        if (!caseId) return;

        // Close existing connection if any
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
        }

        // Create new SSE connection
        const eventSource = new EventSource(`/api/patient/messages/stream?caseId=${caseId}`);
        eventSourceRef.current = eventSource;

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'message' && data.message) {
                    setMessages((prev) => {
                        // Check if message already exists
                        if (prev.some((m) => m.id === data.message.id)) {
                            return prev;
                        }
                        return [...prev, data.message];
                    });
                }
            } catch (error) {
                console.error('Error parsing SSE message:', error);
            }
        };

        eventSource.onerror = (error) => {
            console.error('SSE error:', error);
            // Reconnect after 3 seconds
            setTimeout(() => {
                if (eventSourceRef.current?.readyState === EventSource.CLOSED) {
                    fetchMessages();
                }
            }, 3000);
        };

        return () => {
            eventSource.close();
        };
    }, [caseId, fetchMessages]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSearch = async (query: string) => {
        if (!query.trim() || query.length < 2) {
            setSearchResults([]);
            return;
        }

        try {
            const res = await fetch(`/api/patient/messages/search?q=${encodeURIComponent(query)}&caseId=${caseId}`);
            if (res.ok) {
                const data = await res.json();
                setSearchResults(data.messages || []);
            }
        } catch (error) {
            console.error('Error searching messages:', error);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const uploadFile = async (file: File): Promise<any> => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('caseId', caseId);

        const res = await fetch('/api/patient/messages/upload', {
            method: 'POST',
            body: formData,
        });

        if (!res.ok) {
            throw new Error('File upload failed');
        }

        return res.json();
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() && !selectedFile) return;

        try {
            let attachments = null;
            if (selectedFile) {
                const uploadResult = await uploadFile(selectedFile);
                attachments = [uploadResult.attachment];
            }

            const res = await fetch('/api/patient/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId,
                    content: newMessage,
                    parentId: replyingTo?.id || null,
                    attachments,
                    type: selectedFile ? 'FILE' : 'TEXT',
                }),
            });

            if (res.ok) {
                setNewMessage('');
                setSelectedFile(null);
                setReplyingTo(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                fetchMessages();
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
        }
    };

    const handleVoiceRecordingComplete = async (audioBlob: Blob, duration: number) => {
        try {
            setIsRecordingVoice(true);
            const formData = new FormData();
            formData.append('audio', audioBlob, `voice-${Date.now()}.webm`);
            formData.append('caseId', caseId);
            formData.append('duration', duration.toString());

            const res = await fetch('/api/patient/messages/voice', {
                method: 'POST',
                body: formData,
            });

            if (res.ok) {
                setShowVoiceRecorder(false);
                fetchMessages();
            } else {
                const data = await res.json();
                throw new Error(data.error || 'Failed to send voice message');
            }
        } catch (error) {
            console.error('Error sending voice message:', error);
            alert('Failed to send voice message. Please try again.');
        } finally {
            setIsRecordingVoice(false);
        }
    };

    const handleWhatsApp = async () => {
        if (!newMessage.trim()) return;

        try {
            const res = await fetch('/api/patient/messages/whatsapp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId,
                    message: newMessage,
                }),
            });

            if (res.ok) {
                const data = await res.json();
                window.open(data.whatsappUrl, '_blank');
                setNewMessage('');
                fetchMessages();
            }
        } catch (error) {
            console.error('Error sending WhatsApp message:', error);
        }
    };

    const handleVideoCall = async (provider: string = 'GOOGLE_MEET') => {
        try {
            const res = await fetch('/api/patient/messages/video-call', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId,
                    provider,
                    title: 'Video Consultation',
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setShowVideoCallModal(false);
                fetchMessages();
                if (data.videoCallLink) {
                    window.open(data.videoCallLink, '_blank');
                }
            }
        } catch (error) {
            console.error('Error creating video call:', error);
        }
    };

    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) return <ImageIcon className="w-4 h-4" />;
        if (type === 'application/pdf') return <FileText className="w-4 h-4" />;
        return <File className="w-4 h-4" />;
    };

    const parseAttachments = (attachments: string | null) => {
        if (!attachments) return [];
        try {
            return JSON.parse(attachments);
        } catch {
            return [];
        }
    };

    const isMe = (message: Message) => {
        return message.sender.role === 'PATIENT' || message.sender.email === session?.user?.email;
    };

    return (
        <div className="flex flex-col h-[600px] bg-white border rounded-lg shadow-sm">
            {/* Header */}
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">Case Chat</h3>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowSearch(!showSearch)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                        title="Search messages"
                    >
                        <Search className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setShowVideoCallModal(true)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                        title="Start video call"
                    >
                        <Video className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            {showSearch && (
                <div className="p-3 border-b bg-gray-50">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                handleSearch(e.target.value);
                            }}
                            placeholder="Search messages..."
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                        />
                        <button
                            onClick={() => {
                                setShowSearch(false);
                                setSearchQuery('');
                                setSearchResults([]);
                            }}
                            className="p-2 hover:bg-gray-200 rounded-lg"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    {searchResults.length > 0 && (
                        <div className="mt-2 max-h-40 overflow-y-auto">
                            {searchResults.map((msg) => (
                                <div
                                    key={msg.id}
                                    className="p-2 hover:bg-gray-100 rounded cursor-pointer text-sm"
                                    onClick={() => {
                                        // Scroll to message
                                        const element = document.getElementById(`message-${msg.id}`);
                                        element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        setShowSearch(false);
                                    }}
                                >
                                    <div className="font-medium">{msg.sender.name}</div>
                                    <div className="text-gray-600 truncate">{msg.content}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                    <div className="text-center text-gray-500">Loading messages...</div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-500 mt-10">No messages yet. Start the conversation!</div>
                ) : (
                    messages.map((msg) => {
                        const messageIsMe = isMe(msg);
                        const attachments = parseAttachments(msg.attachments || null);

                        return (
                            <div
                                key={msg.id}
                                id={`message-${msg.id}`}
                                className={`flex ${messageIsMe ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-[70%] ${messageIsMe ? 'items-end' : 'items-start'} flex flex-col`}>
                                    {msg.parent && (
                                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                            <Reply className="w-3 h-3" />
                                            Replying to: {msg.parent.content.substring(0, 50)}...
                                        </div>
                                    )}
                                    <div
                                        className={`rounded-lg p-3 ${
                                            messageIsMe
                                                ? 'bg-primary text-white'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}
                                    >
                                        <div className="text-xs opacity-75 mb-1 flex items-center gap-1">
                                            {!messageIsMe && <User className="w-3 h-3" />}
                                            {msg.sender.name || 'Unknown'}
                                            {msg.sentViaWhatsApp && (
                                                <span title="Sent via WhatsApp">
                                                    <MessageCircle className="w-3 h-3 ml-1" />
                                                </span>
                                            )}
                                        </div>

                                        {/* Video Call Link */}
                                        {msg.videoCallLink && (
                                            <div className="mb-2 p-2 bg-white bg-opacity-20 rounded">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Video className="w-4 h-4" />
                                                    <span className="font-medium">Video Consultation</span>
                                                </div>
                                                <a
                                                    href={msg.videoCallLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm underline"
                                                >
                                                    Join {msg.videoCallProvider || 'Video Call'}
                                                </a>
                                            </div>
                                        )}

                                        {/* Voice Message */}
                                        {msg.voiceUrl && (
                                            <div className="mb-2 flex items-center gap-2">
                                                <button
                                                    onClick={() => {
                                                        const audio = new Audio(msg.voiceUrl!);
                                                        audio.play();
                                                    }}
                                                    className="p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30"
                                                >
                                                    <Play className="w-4 h-4" />
                                                </button>
                                                <span className="text-xs">
                                                    Voice message ({msg.voiceDuration || 0}s)
                                                </span>
                                            </div>
                                        )}

                                        {/* Attachments */}
                                        {attachments.length > 0 && (
                                            <div className="mb-2 space-y-1">
                                                {attachments.map((att: any, idx: number) => (
                                                    <a
                                                        key={idx}
                                                        href={att.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 p-2 bg-white bg-opacity-20 rounded hover:bg-opacity-30"
                                                    >
                                                        {getFileIcon(att.type)}
                                                        <span className="text-sm truncate">{att.name}</span>
                                                        <Download className="w-3 h-3 ml-auto" />
                                                    </a>
                                                ))}
                                            </div>
                                        )}

                                        {/* Message Content */}
                                        {msg.content && <p className="text-sm whitespace-pre-wrap">{msg.content}</p>}

                                        <div className="text-xs opacity-75 mt-1 text-right">
                                            {new Date(msg.createdAt).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setReplyingTo(msg)}
                                        className="text-xs text-gray-500 hover:text-gray-700 mt-1"
                                    >
                                        Reply
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Reply Preview */}
            {replyingTo && (
                <div className="px-4 py-2 bg-gray-50 border-t flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        <span className="font-medium">Replying to:</span> {replyingTo.content.substring(0, 50)}...
                    </div>
                    <button
                        onClick={() => setReplyingTo(null)}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Selected File Preview */}
            {selectedFile && (
                <div className="px-4 py-2 bg-gray-50 border-t flex items-center justify-between">
                    <div className="text-sm text-gray-600 flex items-center gap-2">
                        <File className="w-4 h-4" />
                        {selectedFile.name}
                    </div>
                    <button
                        onClick={() => {
                            setSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Voice Recorder */}
            {showVoiceRecorder && (
                <div className="p-4 border-t bg-gray-50">
                    <VoiceRecorder
                        onRecordingComplete={handleVoiceRecordingComplete}
                        onCancel={() => setShowVoiceRecorder(false)}
                    />
                </div>
            )}

            {/* Input Form */}
            <form onSubmit={sendMessage} className="p-4 border-t flex gap-2">
                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Attach file"
                >
                    <Paperclip className="w-5 h-5" />
                </button>
                <button
                    type="button"
                    onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
                    className={`p-2 rounded-lg transition-colors ${
                        showVoiceRecorder
                            ? 'bg-red-100 text-red-600'
                            : 'hover:bg-gray-100'
                    }`}
                    title="Record voice message"
                >
                    <Mic className="w-5 h-5" />
                </button>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                />
                <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="p-2 hover:bg-green-100 rounded-lg transition-colors"
                    title="Send via WhatsApp"
                >
                    <MessageCircle className="w-5 h-5 text-green-600" />
                </button>
                <button
                    type="submit"
                    disabled={(!newMessage.trim() && !selectedFile) || isRecordingVoice}
                    className="bg-primary text-white p-2 rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>

            {/* Video Call Modal */}
            {showVideoCallModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-bold mb-4">Start Video Call</h3>
                        <div className="space-y-2">
                            <button
                                onClick={() => handleVideoCall('GOOGLE_MEET')}
                                className="w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                            >
                                <div className="font-medium">Google Meet</div>
                                <div className="text-sm text-gray-500">Start a Google Meet session</div>
                            </button>
                            <button
                                onClick={() => handleVideoCall('ZOOM')}
                                className="w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                            >
                                <div className="font-medium">Zoom</div>
                                <div className="text-sm text-gray-500">Start a Zoom meeting</div>
                            </button>
                            <button
                                onClick={() => handleVideoCall('JITSI')}
                                className="w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                            >
                                <div className="font-medium">Jitsi Meet</div>
                                <div className="text-sm text-gray-500">Start a Jitsi session</div>
                            </button>
                        </div>
                        <button
                            onClick={() => setShowVideoCallModal(false)}
                            className="mt-4 w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
