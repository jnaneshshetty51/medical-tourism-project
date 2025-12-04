'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';
import { Search, Send, Paperclip, MoreVertical, Clock, CheckCheck, Zap } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import styles from './chat.module.css';

interface Message {
  id: string;
  conversationId: string;
  senderId?: string;
  senderName: string;
  senderType: string;
  message: string;
  messageType: string;
  fileUrl?: string;
  fileName?: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  patientId?: string;
  guestEmail?: string;
  guestName?: string;
  status: string;
  lastMessageAt: string;
  patient?: {
    id: string;
    name: string;
    email: string;
  };
  messages: Message[];
  _count: {
    messages: number;
  };
}

interface QuickReply {
  id: string;
  title: string;
  message: string;
  category: string;
}

const QUICK_REPLIES: QuickReply[] = [
  { id: '1', title: 'Welcome', message: 'Hello! Welcome to AstraVeda. How can I help you today?', category: 'GREETING' },
  { id: '2', title: 'Thank You', message: 'Thank you for contacting us! We\'ll get back to you shortly.', category: 'GREETING' },
  { id: '3', title: 'Pricing Info', message: 'I\'d be happy to provide pricing information. Could you please tell me which treatment you\'re interested in?', category: 'PRICING' },
  { id: '4', title: 'Hospital List', message: 'We work with over 500 accredited hospitals across India. Which city are you considering?', category: 'HOSPITALS' },
  { id: '5', title: 'Schedule Consultation', message: 'I can help you schedule a free consultation. What dates work best for you?', category: 'SCHEDULING' },
  { id: '6', title: 'Treatment Duration', message: 'Treatment duration varies by procedure. Let me get you specific information for your case.', category: 'INFO' },
  { id: '7', title: 'Success Rates', message: 'Our partner hospitals have excellent success rates. Which specific treatment are you asking about?', category: 'INFO' },
  { id: '8', title: 'Visa Assistance', message: 'Yes, we provide complete visa assistance including medical visa applications and documentation.', category: 'TRAVEL' },
  { id: '9', title: 'Travel Arrangements', message: 'We handle all travel arrangements including flights, accommodation, and local transportation.', category: 'TRAVEL' },
  { id: '10', title: 'Medical Records', message: 'Please share your medical reports/records. You can upload them here or email to medical@astraveda.in', category: 'DOCUMENTS' },
  { id: '11', title: 'Insurance', message: 'We work with most international insurance providers. Do you have medical travel insurance?', category: 'INSURANCE' },
  { id: '12', title: 'Follow-up Care', message: 'We provide comprehensive post-treatment follow-up care and support throughout your recovery.', category: 'CARE' },
];

export default function AdminChatPage() {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
    
    // Initialize Socket.io
    socketRef.current = io({
      path: '/api/socket',
      addTrailingSlash: false,
    });

    socketRef.current.on('connect', () => {
      console.log('Admin connected to chat');
    });

    socketRef.current.on('new-message', (message: Message) => {
      if (selectedConversation && message.conversationId === selectedConversation.id) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      }
      
      // Update conversation list
      fetchConversations();
    });

    socketRef.current.on('typing-indicator', (data: { isTyping: boolean }) => {
      setIsTyping(data.isTyping);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      socketRef.current?.emit('join-conversation', {
        userId: session?.user?.id,
        name: session?.user?.name,
        conversationId: selectedConversation.id,
      });
      
      setMessages(selectedConversation.messages || []);
      scrollToBottom();
    }
  }, [selectedConversation, session]);

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/chat/conversations');
      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations || []);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = (messageText?: string) => {
    const textToSend = messageText || inputMessage;
    if (!textToSend.trim() || !selectedConversation || !socketRef.current) return;

    socketRef.current.emit('send-message', {
      conversationId: selectedConversation.id,
      message: textToSend.trim(),
      senderName: session?.user?.name || 'Support',
      senderType: 'STAFF',
      senderId: session?.user?.id,
    });

    setInputMessage('');
    setShowQuickReplies(false);
  };

  const handleQuickReply = (reply: QuickReply) => {
    handleSendMessage(reply.message);
  };

  const handleCloseConversation = async () => {
    if (!selectedConversation) return;

    try {
      await fetch(`/api/chat/conversations/${selectedConversation.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CLOSED' }),
      });
      
      fetchConversations();
      setSelectedConversation(null);
    } catch (error) {
      console.error('Error closing conversation:', error);
    }
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      conv.patient?.name?.toLowerCase().includes(searchLower) ||
      conv.patient?.email?.toLowerCase().includes(searchLower) ||
      conv.guestName?.toLowerCase().includes(searchLower) ||
      conv.guestEmail?.toLowerCase().includes(searchLower)
    );
  });

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <AdminLayout title="Live Chat Support">
      <div className={styles.container}>
        {/* Conversations Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h2 className={styles.sidebarTitle}>Conversations</h2>
            <div className={styles.conversationCount}>
              {conversations.filter(c => c.status === 'ACTIVE').length} active
            </div>
          </div>

          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.conversationsList}>
            {loading ? (
              <div className={styles.loadingState}>Loading...</div>
            ) : filteredConversations.length === 0 ? (
              <div className={styles.emptyState}>
                No conversations yet
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`${styles.conversationItem} ${
                    selectedConversation?.id === conv.id ? styles.active : ''
                  }`}
                >
                  <div className={styles.conversationAvatar}>
                    {(conv.patient?.name || conv.guestName || 'G')[0].toUpperCase()}
                  </div>
                  <div className={styles.conversationContent}>
                    <div className={styles.conversationHeader}>
                      <span className={styles.conversationName}>
                        {conv.patient?.name || conv.guestName || 'Guest User'}
                      </span>
                      <span className={styles.conversationTime}>
                        {formatTime(conv.lastMessageAt)}
                      </span>
                    </div>
                    <div className={styles.conversationPreview}>
                      {conv.messages[0]?.message?.substring(0, 50) || 'New conversation'}
                      {conv.messages[0]?.message?.length > 50 && '...'}
                    </div>
                    {conv._count.messages > 0 && (
                      <div className={styles.messageCount}>{conv._count.messages}</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={styles.chatArea}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className={styles.chatHeader}>
                <div className={styles.chatHeaderLeft}>
                  <div className={styles.chatAvatar}>
                    {(selectedConversation.patient?.name || selectedConversation.guestName || 'G')[0].toUpperCase()}
                  </div>
                  <div className={styles.chatHeaderInfo}>
                    <h3 className={styles.chatHeaderName}>
                      {selectedConversation.patient?.name || selectedConversation.guestName || 'Guest User'}
                    </h3>
                    <p className={styles.chatHeaderEmail}>
                      {selectedConversation.patient?.email || selectedConversation.guestEmail}
                    </p>
                  </div>
                </div>
                <div className={styles.chatHeaderActions}>
                  <button className={styles.headerButton} title="AI Assist">
                    <Zap size={18} />
                  </button>
                  <button className={styles.headerButton} onClick={handleCloseConversation}>
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className={styles.messagesArea}>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`${styles.message} ${
                      msg.senderType === 'STAFF' || msg.senderType === 'ADMIN'
                        ? styles.myMessage
                        : styles.theirMessage
                    }`}
                  >
                    <div className={styles.messageContent}>
                      {msg.senderType !== 'STAFF' && msg.senderType !== 'ADMIN' && (
                        <div className={styles.senderName}>{msg.senderName}</div>
                      )}
                      <p className={styles.messageText}>{msg.message}</p>
                      <div className={styles.messageTime}>
                        {new Date(msg.createdAt).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true,
                        })}
                        {msg.senderType === 'STAFF' || msg.senderType === 'ADMIN' ? (
                          msg.isRead ? (
                            <CheckCheck size={14} className={styles.readIcon} />
                          ) : (
                            <CheckCheck size={14} className={styles.sentIcon} />
                          )
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className={styles.typingIndicator}>
                    <div className={styles.typingDots}>
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Replies */}
              {showQuickReplies && (
                <div className={styles.quickRepliesPanel}>
                  <div className={styles.quickRepliesHeader}>
                    <span>Quick Replies</span>
                    <button onClick={() => setShowQuickReplies(false)}>×</button>
                  </div>
                  <div className={styles.quickRepliesGrid}>
                    {QUICK_REPLIES.map((reply) => (
                      <button
                        key={reply.id}
                        onClick={() => handleQuickReply(reply)}
                        className={styles.quickReplyButton}
                      >
                        <strong>{reply.title}</strong>
                        <span>{reply.message.substring(0, 60)}...</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area */}
              <div className={styles.inputArea}>
                <button className={styles.inputButton} title="Attach file">
                  <Paperclip size={20} />
                </button>
                <button
                  className={styles.inputButton}
                  onClick={() => setShowQuickReplies(!showQuickReplies)}
                  title="Quick replies"
                >
                  <Zap size={20} />
                </button>
                <textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type your message..."
                  className={styles.messageInput}
                  rows={1}
                />
                <button
                  onClick={() => handleSendMessage()}
                  className={styles.sendButton}
                  disabled={!inputMessage.trim()}
                >
                  <Send size={20} />
                </button>
              </div>
            </>
          ) : (
            <div className={styles.emptyChat}>
              <div className={styles.emptyChatIcon}>💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the sidebar to start chatting</p>
            </div>
          )}
        </div>

        {/* Info Panel */}
        {selectedConversation && (
          <div className={styles.infoPanel}>
            <div className={styles.infoPanelSection}>
              <h4 className={styles.infoPanelTitle}>Contact Information</h4>
              <div className={styles.infoItem}>
                <strong>Name:</strong>
                <span>{selectedConversation.patient?.name || selectedConversation.guestName || 'Guest'}</span>
              </div>
              <div className={styles.infoItem}>
                <strong>Email:</strong>
                <span>{selectedConversation.patient?.email || selectedConversation.guestEmail}</span>
              </div>
              <div className={styles.infoItem}>
                <strong>Status:</strong>
                <span className={styles.statusBadge}>{selectedConversation.status}</span>
              </div>
            </div>

            <div className={styles.infoPanelSection}>
              <h4 className={styles.infoPanelTitle}>Actions</h4>
              <button className={styles.actionButton}>View Profile</button>
              <button className={styles.actionButton}>Assign to Staff</button>
              <button className={styles.actionButton} onClick={handleCloseConversation}>
                Close Conversation
              </button>
            </div>

            <div className={styles.infoPanelSection}>
              <h4 className={styles.infoPanelTitle}>AI Assistant</h4>
              <p className={styles.aiInfo}>
                AI can help suggest responses based on context
              </p>
              <button className={styles.aiButton}>
                <Zap size={16} />
                Get AI Suggestions
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

