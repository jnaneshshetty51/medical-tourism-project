'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';
import { 
  MessageCircle, 
  X, 
  Send, 
  Paperclip, 
  Minimize2, 
  Clock,
  CheckCheck,
  Loader2
} from 'lucide-react';
import styles from './LiveChatWidget.module.css';

interface Message {
  id: string;
  senderId?: string;
  senderName: string;
  senderType: 'PATIENT' | 'STAFF' | 'ADMIN' | 'GUEST' | 'SYSTEM';
  message: string;
  messageType: 'TEXT' | 'FILE' | 'IMAGE' | 'SYSTEM';
  fileUrl?: string;
  fileName?: string;
  isRead: boolean;
  createdAt: string;
}

interface QuickReply {
  id: string;
  title: string;
  message: string;
  category?: string;
}

const QUICK_REPLIES: QuickReply[] = [
  { id: '1', title: '👋 Hi there!', message: 'Hello! I\'d like to know more about your services.', category: 'GREETING' },
  { id: '2', title: '💰 Pricing', message: 'Can you provide pricing information?', category: 'PRICING' },
  { id: '3', title: '📅 Schedule', message: 'I\'d like to schedule a consultation.', category: 'SCHEDULING' },
  { id: '4', title: '🏥 Hospitals', message: 'Which hospitals do you work with?', category: 'HOSPITALS' },
];

export default function LiveChatWidget() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Business hours check
  const isBusinessHours = () => {
    const now = new Date();
    const hours = now.getHours();
    const day = now.getDay();
    
    // Monday-Friday 9 AM - 6 PM (adjust as needed)
    return day >= 1 && day <= 5 && hours >= 9 && hours < 18;
  };

  const [isAvailable, setIsAvailable] = useState(isBusinessHours());

  useEffect(() => {
    // Check availability every minute
    const interval = setInterval(() => {
      setIsAvailable(isBusinessHours());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Initialize Socket.io connection
  useEffect(() => {
    if (isOpen && !socketRef.current) {
      // Initialize socket connection
      socketRef.current = io({
        path: '/api/socket',
        addTrailingSlash: false,
      });

      socketRef.current.on('connect', () => {
        console.log('Connected to chat server');
        setIsConnected(true);
        
        // Join or create conversation
        const userData = session?.user 
          ? { userId: session.user.id, name: session.user.name, email: session.user.email }
          : { name: 'Guest', email: localStorage.getItem('guestEmail') || '' };
        
        socketRef.current?.emit('join-conversation', userData);
      });

      socketRef.current.on('disconnect', () => {
        console.log('Disconnected from chat server');
        setIsConnected(false);
      });

      socketRef.current.on('conversation-joined', (data: { conversationId: string, messages: Message[] }) => {
        setConversationId(data.conversationId);
        setMessages(data.messages || []);
        setShowQuickReplies(data.messages.length === 0);
        scrollToBottom();
      });

      socketRef.current.on('new-message', (message: Message) => {
        setMessages(prev => [...prev, message]);
        setShowQuickReplies(false);
        
        // Update unread count if chat is closed or minimized
        if (!isOpen || isMinimized) {
          setUnreadCount(prev => prev + 1);
        }
        
        scrollToBottom();
      });

      socketRef.current.on('typing-indicator', (data: { isTyping: boolean, userName: string }) => {
        setIsTyping(data.isTyping);
      });

      socketRef.current.on('message-read', (data: { messageId: string }) => {
        setMessages(prev => prev.map(msg => 
          msg.id === data.messageId ? { ...msg, isRead: true } : msg
        ));
      });

      return () => {
        socketRef.current?.disconnect();
        socketRef.current = null;
      };
    }
  }, [isOpen, session]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleOpen = () => {
    setIsOpen(true);
    setIsMinimized(false);
    setUnreadCount(0);
    
    // Mark messages as read
    if (conversationId && socketRef.current) {
      messages.forEach(msg => {
        if (!msg.isRead && msg.senderType !== 'PATIENT' && msg.senderType !== 'GUEST') {
          socketRef.current?.emit('mark-read', { messageId: msg.id });
        }
      });
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsMinimized(false);
  };

  const handleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const sendMessage = (messageText: string) => {
    if (!messageText.trim() || !conversationId || !socketRef.current) return;

    const newMessage = {
      conversationId,
      message: messageText.trim(),
      senderName: session?.user?.name || 'Guest',
      senderType: session?.user ? 'PATIENT' : 'GUEST',
    };

    socketRef.current.emit('send-message', newMessage);
    setInputMessage('');
    setShowQuickReplies(false);
    scrollToBottom();
  };

  const handleSend = () => {
    sendMessage(inputMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
    
    // Send typing indicator
    if (socketRef.current && conversationId) {
      socketRef.current.emit('typing', { conversationId, isTyping: true });
      
      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        socketRef.current?.emit('typing', { conversationId, isTyping: false });
      }, 2000);
    }
  };

  const handleQuickReply = (reply: QuickReply) => {
    sendMessage(reply.message);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !conversationId || !socketRef.current) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('conversationId', conversationId);

      const response = await fetch('/api/chat/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        
        socketRef.current.emit('send-message', {
          conversationId,
          message: `Sent a file: ${file.name}`,
          messageType: 'FILE',
          fileUrl: data.fileUrl,
          fileName: file.name,
          fileSize: file.size,
          senderName: session?.user?.name || 'Guest',
          senderType: session?.user ? 'PATIENT' : 'GUEST',
        });
      } else {
        alert('Failed to upload file');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Don't render on admin/hospital dashboards
  if (typeof window !== 'undefined' && (
    window.location.pathname.startsWith('/admin') ||
    window.location.pathname.startsWith('/hospital')
  )) {
    return null;
  }

  return (
    <>
      {/* Chat Bubble Button */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className={styles.chatBubble}
          aria-label="Open live chat"
          data-onboarding="chat-bubble"
        >
          <MessageCircle size={24} />
          {unreadCount > 0 && (
            <span className={styles.badge}>{unreadCount}</span>
          )}
          {isAvailable && <span className={styles.onlineIndicator} />}
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`${styles.chatWindow} ${isMinimized ? styles.minimized : ''}`}>
          {/* Header */}
          <div className={styles.chatHeader}>
            <div className={styles.headerContent}>
              <div className={styles.avatarGroup}>
                <div className={styles.avatar}>
                  <MessageCircle size={20} />
                </div>
                <div className={styles.headerText}>
                  <h3 className={styles.headerTitle}>AstraVeda Support</h3>
                  <p className={styles.headerStatus}>
                    {isConnected ? (
                      <>
                        <span className={styles.statusDot} />
                        {isAvailable ? 'Online' : 'Offline'}
                      </>
                    ) : (
                      'Connecting...'
                    )}
                  </p>
                </div>
              </div>
              <div className={styles.headerActions}>
                {!isAvailable && (
                  <div className={styles.hoursInfo}>
                    <Clock size={14} />
                    <span className={styles.hoursText}>Mon-Fri 9AM-6PM</span>
                  </div>
                )}
                <button
                  onClick={handleMinimize}
                  className={styles.headerButton}
                  aria-label="Minimize chat"
                >
                  <Minimize2 size={18} />
                </button>
                <button
                  onClick={handleClose}
                  className={styles.headerButton}
                  aria-label="Close chat"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          {!isMinimized && (
            <>
              <div className={styles.messagesArea}>
                {messages.length === 0 && (
                  <div className={styles.welcomeMessage}>
                    <div className={styles.welcomeIcon}>👋</div>
                    <h4>Welcome to AstraVeda Support!</h4>
                    <p>How can we help you today?</p>
                  </div>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`${styles.message} ${
                      msg.senderType === 'PATIENT' || msg.senderType === 'GUEST'
                        ? styles.myMessage
                        : styles.theirMessage
                    } ${msg.messageType === 'SYSTEM' ? styles.systemMessage : ''}`}
                  >
                    <div className={styles.messageContent}>
                      {msg.senderType !== 'PATIENT' && msg.senderType !== 'GUEST' && msg.messageType !== 'SYSTEM' && (
                        <div className={styles.senderName}>{msg.senderName}</div>
                      )}
                      {msg.messageType === 'FILE' ? (
                        <a 
                          href={msg.fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={styles.fileMessage}
                        >
                          <Paperclip size={16} />
                          {msg.fileName}
                        </a>
                      ) : (
                        <p className={styles.messageText}>{msg.message}</p>
                      )}
                      <div className={styles.messageTime}>
                        {formatTime(msg.createdAt)}
                        {msg.senderType === 'PATIENT' || msg.senderType === 'GUEST' ? (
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
              {showQuickReplies && messages.length === 0 && (
                <div className={styles.quickReplies}>
                  <p className={styles.quickRepliesTitle}>Quick replies:</p>
                  <div className={styles.quickRepliesGrid}>
                    {QUICK_REPLIES.map((reply) => (
                      <button
                        key={reply.id}
                        onClick={() => handleQuickReply(reply)}
                        className={styles.quickReplyButton}
                      >
                        {reply.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area */}
              <div className={styles.inputArea}>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className={styles.fileInput}
                  accept="image/*,.pdf,.doc,.docx"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={styles.attachButton}
                  disabled={isUploading || !conversationId}
                  aria-label="Attach file"
                >
                  {isUploading ? (
                    <Loader2 size={20} className={styles.spinner} />
                  ) : (
                    <Paperclip size={20} />
                  )}
                </button>
                <textarea
                  value={inputMessage}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  placeholder={isConnected ? "Type your message..." : "Connecting..."}
                  className={styles.messageInput}
                  rows={1}
                  disabled={!isConnected || !conversationId}
                />
                <button
                  onClick={handleSend}
                  className={styles.sendButton}
                  disabled={!inputMessage.trim() || !isConnected || !conversationId}
                  aria-label="Send message"
                >
                  <Send size={20} />
                </button>
              </div>

              {/* Powered by notice */}
              <div className={styles.poweredBy}>
                <span>Powered by AstraVeda Live Chat</span>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

