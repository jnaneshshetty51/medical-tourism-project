'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, X, Send, Minimize2, Maximize2 } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface WhatsAppChatWidgetProps {
    caseId?: string;
    caseTitle?: string;
}

export default function WhatsAppChatWidget({ caseId, caseTitle }: WhatsAppChatWidgetProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const { data: session } = useSession();

    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '1234567890';

    const handleSendMessage = async () => {
        if (!message.trim()) return;

        setIsSending(true);
        try {
            let whatsappUrl: string;
            let encodedMessage = encodeURIComponent(message.trim());

            // If we have a caseId, use the API to create a message record
            if (caseId && session) {
                const res = await fetch('/api/patient/messages/whatsapp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        caseId,
                        message: message.trim(),
                    }),
                });

                if (res.ok) {
                    const data = await res.json();
                    whatsappUrl = data.whatsappUrl;
                } else {
                    // Fallback to direct WhatsApp link
                    whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;
                }
            } else {
                // Direct WhatsApp link without case context
                const defaultMessage = caseTitle 
                    ? `Hello! I have a question about my case: ${caseTitle}\n\n${message.trim()}`
                    : message.trim();
                encodedMessage = encodeURIComponent(defaultMessage);
                whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;
            }

            // Open WhatsApp
            window.open(whatsappUrl, '_blank');
            
            // Clear message and close/minimize widget
            setMessage('');
            setIsMinimized(true);
        } catch (error) {
            console.error('Error sending WhatsApp message:', error);
            alert('Failed to open WhatsApp. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // Auto-open on first visit (optional - can be removed if not desired)
    useEffect(() => {
        const hasSeenWidget = localStorage.getItem('whatsapp_widget_seen');
        if (!hasSeenWidget && !isOpen) {
            // Don't auto-open, just mark as seen
            localStorage.setItem('whatsapp_widget_seen', 'true');
        }
    }, []);

    return (
        <>
            {/* Floating Button */}
            {!isOpen && (
                <button
                    onClick={() => {
                        setIsOpen(true);
                        setIsMinimized(false);
                    }}
                    className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
                    aria-label="Open WhatsApp Chat"
                    style={{
                        width: '60px',
                        height: '60px',
                        boxShadow: '0 4px 12px rgba(37, 211, 102, 0.4)',
                    }}
                >
                    <MessageCircle size={28} className="group-hover:scale-110 transition-transform" />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                        1
                    </span>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div
                    className={`fixed bottom-6 right-6 z-50 bg-white rounded-lg shadow-2xl transition-all duration-300 ${
                        isMinimized ? 'w-80 h-14' : 'w-96 h-[500px]'
                    }`}
                    style={{
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                    }}
                >
                    {/* Header */}
                    <div
                        className="bg-[#25D366] text-white p-4 rounded-t-lg flex items-center justify-between cursor-pointer"
                        onClick={() => setIsMinimized(!isMinimized)}
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 rounded-full p-2">
                                <MessageCircle size={20} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm">WhatsApp Support</h3>
                                <p className="text-xs text-white/90">
                                    {isMinimized ? 'Click to expand' : 'We typically reply within minutes'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsMinimized(!isMinimized);
                                }}
                                className="text-white/90 hover:text-white transition-colors"
                                aria-label={isMinimized ? 'Maximize' : 'Minimize'}
                            >
                                {isMinimized ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsOpen(false);
                                }}
                                className="text-white/90 hover:text-white transition-colors"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {!isMinimized && (
                        <>
                            {/* Chat Body */}
                            <div className="h-[380px] flex flex-col p-4 bg-gray-50">
                                {/* Welcome Message */}
                                <div className="flex-1 flex flex-col justify-center items-center text-center p-6">
                                    <div className="bg-[#25D366] rounded-full p-4 mb-4">
                                        <MessageCircle size={32} className="text-white" />
                                    </div>
                                    <h4 className="font-semibold text-gray-900 mb-2">
                                        Chat with us on WhatsApp
                                    </h4>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Send us a message and we'll respond as soon as possible.
                                    </p>
                                    {caseTitle && (
                                        <div className="bg-primary/10 border border-blue-200 rounded-lg p-3 text-sm text-blue-800 w-full">
                                            <strong>Case:</strong> {caseTitle}
                                        </div>
                                    )}
                                </div>

                                {/* Quick Actions */}
                                <div className="space-y-2 mb-4">
                                    <button
                                        onClick={() => setMessage('Hello! I need help with my case.')}
                                        className="w-full text-left px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        💬 I need help with my case
                                    </button>
                                    <button
                                        onClick={() => setMessage('Can you provide an update on my treatment plan?')}
                                        className="w-full text-left px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        📋 Update on treatment plan
                                    </button>
                                    <button
                                        onClick={() => setMessage('I have a question about my payment.')}
                                        className="w-full text-left px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        💳 Payment question
                                    </button>
                                </div>
                            </div>

                            {/* Input Area */}
                            <div className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
                                <div className="flex gap-2">
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Type your message..."
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:border-transparent resize-none"
                                        rows={2}
                                        disabled={isSending}
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={!message.trim() || isSending}
                                        className="bg-[#25D366] hover:bg-[#128C7E] text-white rounded-lg px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                                        aria-label="Send message"
                                    >
                                        {isSending ? (
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Send size={20} />
                                        )}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    Press Enter to send, Shift+Enter for new line
                                </p>
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
}

