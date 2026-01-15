'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './communication.module.css';

interface MessageTemplate {
  id: string;
  name: string;
  category: string;
  language: string;
  usageCount: number;
  isActive: boolean;
  isDefault: boolean;
  _count: { automationRules: number };
}

interface Automation {
  id: string;
  name: string;
  triggerType: string;
  isActive: boolean;
  executionCount: number;
  template?: { name: string };
  sendEmail: boolean;
  sendSMS: boolean;
  sendWhatsApp: boolean;
}

interface VideoConsultation {
  id: string;
  scheduledAt: string;
  duration: number;
  provider: string;
  status: string;
  meetingLink?: string;
  case?: {
    patient: {
      name: string;
      email: string;
    };
  };
}

interface AutoReplyRule {
  id: string;
  name: string;
  keywords: string[];
  replyMessage: string;
  isActive: boolean;
  usageCount: number;
}

export default function CommunicationHubPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    'templates' | 'automation' | 'video' | 'autoReply' | 'tracking'
  >('templates');

  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [consultations, setConsultations] = useState<VideoConsultation[]>([]);
  const [autoReplyRules, setAutoReplyRules] = useState<AutoReplyRule[]>([]);
  const [loading, setLoading] = useState(true);

  // Template form state
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateForm, setTemplateForm] = useState({
    name: '',
    category: 'GENERAL',
    emailSubject: '',
    emailBody: '',
    smsContent: '',
    whatsappContent: '',
    language: 'en',
  });

  // Automation form state
  const [showAutomationForm, setShowAutomationForm] = useState(false);
  const [automationForm, setAutomationForm] = useState({
    name: '',
    triggerType: 'PRE_ARRIVAL',
    templateId: '',
    triggerOffset: 24,
    triggerOffsetUnit: 'HOURS',
    sendEmail: true,
    sendSMS: false,
    sendWhatsApp: false,
  });

  // Video consultation form
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [videoForm, setVideoForm] = useState({
    caseId: '',
    patientId: '',
    scheduledAt: '',
    duration: 30,
    provider: 'JITSI',
  });

  // Auto-reply form
  const [showAutoReplyForm, setShowAutoReplyForm] = useState(false);
  const [autoReplyForm, setAutoReplyForm] = useState({
    name: '',
    keywords: [] as string[],
    keywordInput: '',
    replyMessage: '',
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);

      if (activeTab === 'templates') {
        const res = await fetch('/api/hospital/communication/templates');
        const data = await res.json();
        if (res.ok) setTemplates(data.templates || []);
      } else if (activeTab === 'automation') {
        const res = await fetch('/api/hospital/communication/automation');
        const data = await res.json();
        if (res.ok) setAutomations(data.automations || []);
      } else if (activeTab === 'video') {
        const res = await fetch('/api/hospital/communication/video?upcoming=true');
        const data = await res.json();
        if (res.ok) setConsultations(data.consultations || []);
      } else if (activeTab === 'autoReply') {
        const res = await fetch('/api/hospital/communication/auto-reply');
        const data = await res.json();
        if (res.ok) setAutoReplyRules(data.rules || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/communication/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateForm),
      });

      if (res.ok) {
        alert('Template created!');
        setShowTemplateForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating template:', error);
    }
  };

  const handleCreateAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/communication/automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(automationForm),
      });

      if (res.ok) {
        alert('Automation created!');
        setShowAutomationForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating automation:', error);
    }
  };

  const handleScheduleVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/communication/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(videoForm),
      });

      if (res.ok) {
        alert('Video consultation scheduled!');
        setShowVideoForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error scheduling consultation:', error);
    }
  };

  const handleCreateAutoReply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/communication/auto-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...autoReplyForm,
          keywords: autoReplyForm.keywords,
        }),
      });

      if (res.ok) {
        alert('Auto-reply rule created!');
        setShowAutoReplyForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating auto-reply:', error);
    }
  };

  const addKeyword = () => {
    if (autoReplyForm.keywordInput.trim()) {
      setAutoReplyForm({
        ...autoReplyForm,
        keywords: [...autoReplyForm.keywords, autoReplyForm.keywordInput.trim()],
        keywordInput: '',
      });
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Communication Hub</h1>
          <p className={styles.subtitle}>
            Manage templates, automation, and multi-channel communications
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'templates' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('templates')}
        >
          📧 Message Templates
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'automation' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('automation')}
        >
          ⚡ Automation Rules
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'video' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('video')}
        >
          📹 Video Consultations
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'autoReply' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('autoReply')}
        >
          🤖 Auto-Reply
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'tracking' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('tracking')}
        >
          📊 Multi-Channel Tracking
        </button>
      </div>

      {/* Message Templates Tab */}
      {activeTab === 'templates' && (
        <div className={styles.content}>
          <div className={styles.contentHeader}>
            <h2>Message Templates</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowTemplateForm(!showTemplateForm)}
            >
              {showTemplateForm ? 'Cancel' : '+ Create Template'}
            </button>
          </div>

          {showTemplateForm && (
            <form onSubmit={handleCreateTemplate} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Template Name *</label>
                  <input
                    type="text"
                    value={templateForm.name}
                    onChange={(e) =>
                      setTemplateForm({ ...templateForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Category *</label>
                  <select
                    value={templateForm.category}
                    onChange={(e) =>
                      setTemplateForm({ ...templateForm, category: e.target.value })
                    }
                  >
                    <option value="WELCOME">Welcome Message</option>
                    <option value="APPOINTMENT_REMINDER">Appointment Reminder</option>
                    <option value="FOLLOW_UP">Follow-up</option>
                    <option value="PAYMENT">Payment</option>
                    <option value="DOCUMENT_REQUEST">Document Request</option>
                    <option value="GENERAL">General</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Language</label>
                  <select
                    value={templateForm.language}
                    onChange={(e) =>
                      setTemplateForm({ ...templateForm, language: e.target.value })
                    }
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="hi">Hindi</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Email Subject</label>
                <input
                  type="text"
                  value={templateForm.emailSubject}
                  onChange={(e) =>
                    setTemplateForm({ ...templateForm, emailSubject: e.target.value })
                  }
                  placeholder="Use {{patientName}}, {{caseId}}, etc."
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email Body</label>
                <textarea
                  value={templateForm.emailBody}
                  onChange={(e) =>
                    setTemplateForm({ ...templateForm, emailBody: e.target.value })
                  }
                  rows={6}
                  placeholder="Dear {{patientName}}, your appointment is scheduled for {{appointmentDate}}..."
                />
              </div>

              <div className={styles.formGroup}>
                <label>SMS Content (160 chars)</label>
                <textarea
                  value={templateForm.smsContent}
                  onChange={(e) =>
                    setTemplateForm({ ...templateForm, smsContent: e.target.value })
                  }
                  rows={3}
                  maxLength={160}
                />
              </div>

              <button type="submit" className={styles.submitButton}>
                Create Template
              </button>
            </form>
          )}

          <div className={styles.grid}>
            {templates.map((template) => (
              <div key={template.id} className={styles.card}>
                <h3>{template.name}</h3>
                <div className={styles.badges}>
                  <span className={styles.badge}>{template.category}</span>
                  <span className={styles.badge}>{template.language.toUpperCase()}</span>
                  {template.isDefault && <span className={styles.badgeDefault}>Default</span>}
                </div>
                <div className={styles.stats}>
                  <div>Used: {template.usageCount} times</div>
                  <div>Automations: {template._count.automationRules}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Automation Rules Tab */}
      {activeTab === 'automation' && (
        <div className={styles.content}>
          <div className={styles.contentHeader}>
            <h2>Automation Rules</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowAutomationForm(!showAutomationForm)}
            >
              {showAutomationForm ? 'Cancel' : '+ Create Rule'}
            </button>
          </div>

          {showAutomationForm && (
            <form onSubmit={handleCreateAutomation} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Rule Name *</label>
                  <input
                    type="text"
                    value={automationForm.name}
                    onChange={(e) =>
                      setAutomationForm({ ...automationForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Trigger Type *</label>
                  <select
                    value={automationForm.triggerType}
                    onChange={(e) =>
                      setAutomationForm({
                        ...automationForm,
                        triggerType: e.target.value,
                      })
                    }
                  >
                    <option value="PRE_ARRIVAL">Pre-Arrival Welcome</option>
                    <option value="APPOINTMENT_REMINDER">Appointment Reminder</option>
                    <option value="POST_PROCEDURE">Post-Procedure Follow-up</option>
                    <option value="PAYMENT_DUE">Payment Due</option>
                    <option value="DOCUMENT_PENDING">Document Pending</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Template</label>
                  <select
                    value={automationForm.templateId}
                    onChange={(e) =>
                      setAutomationForm({
                        ...automationForm,
                        templateId: e.target.value,
                      })
                    }
                  >
                    <option value="">-- Select Template --</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Trigger Offset</label>
                  <div className={styles.offsetGroup}>
                    <input
                      type="number"
                      value={automationForm.triggerOffset}
                      onChange={(e) =>
                        setAutomationForm({
                          ...automationForm,
                          triggerOffset: parseInt(e.target.value),
                        })
                      }
                      min="0"
                    />
                    <select
                      value={automationForm.triggerOffsetUnit}
                      onChange={(e) =>
                        setAutomationForm({
                          ...automationForm,
                          triggerOffsetUnit: e.target.value,
                        })
                      }
                    >
                      <option value="MINUTES">Minutes</option>
                      <option value="HOURS">Hours</option>
                      <option value="DAYS">Days</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className={styles.channelGroup}>
                <label>Send Via:</label>
                <div className={styles.checkboxes}>
                  <label>
                    <input
                      type="checkbox"
                      checked={automationForm.sendEmail}
                      onChange={(e) =>
                        setAutomationForm({
                          ...automationForm,
                          sendEmail: e.target.checked,
                        })
                      }
                    />
                    <span>📧 Email</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={automationForm.sendSMS}
                      onChange={(e) =>
                        setAutomationForm({
                          ...automationForm,
                          sendSMS: e.target.checked,
                        })
                      }
                    />
                    <span>📱 SMS</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={automationForm.sendWhatsApp}
                      onChange={(e) =>
                        setAutomationForm({
                          ...automationForm,
                          sendWhatsApp: e.target.checked,
                        })
                      }
                    />
                    <span>💬 WhatsApp</span>
                  </label>
                </div>
              </div>

              <button type="submit" className={styles.submitButton}>
                Create Automation
              </button>
            </form>
          )}

          <div className={styles.grid}>
            {automations.map((auto) => (
              <div key={auto.id} className={styles.card}>
                <h3>{auto.name}</h3>
                <div className={styles.badges}>
                  <span className={styles.badge}>{auto.triggerType}</span>
                  {auto.isActive ? (
                    <span className={styles.badgeActive}>Active</span>
                  ) : (
                    <span className={styles.badgeInactive}>Inactive</span>
                  )}
                </div>
                <div className={styles.channels}>
                  {auto.sendEmail && <span>📧</span>}
                  {auto.sendSMS && <span>📱</span>}
                  {auto.sendWhatsApp && <span>💬</span>}
                </div>
                <div className={styles.stats}>
                  Executed: {auto.executionCount} times
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Consultations Tab */}
      {activeTab === 'video' && (
        <div className={styles.content}>
          <div className={styles.contentHeader}>
            <h2>Video Consultations</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowVideoForm(!showVideoForm)}
            >
              {showVideoForm ? 'Cancel' : '+ Schedule Consultation'}
            </button>
          </div>

          {showVideoForm && (
            <form onSubmit={handleScheduleVideo} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Case ID *</label>
                  <input
                    type="text"
                    value={videoForm.caseId}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, caseId: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Patient ID *</label>
                  <input
                    type="text"
                    value={videoForm.patientId}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, patientId: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Scheduled Time *</label>
                  <input
                    type="datetime-local"
                    value={videoForm.scheduledAt}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, scheduledAt: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    value={videoForm.duration}
                    onChange={(e) =>
                      setVideoForm({
                        ...videoForm,
                        duration: parseInt(e.target.value),
                      })
                    }
                    min="15"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Provider</label>
                  <select
                    value={videoForm.provider}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, provider: e.target.value })
                    }
                  >
                    <option value="JITSI">Jitsi Meet (Free)</option>
                    <option value="ZOOM">Zoom</option>
                    <option value="GOOGLE_MEET">Google Meet</option>
                  </select>
                </div>
              </div>

              <button type="submit" className={styles.submitButton}>
                Schedule Consultation
              </button>
            </form>
          )}

          <div className={styles.consultationsList}>
            {consultations.map((consult) => (
              <div key={consult.id} className={styles.consultationCard}>
                <div className={styles.consultDate}>
                  {new Date(consult.scheduledAt).toLocaleString()}
                </div>
                <div className={styles.consultPatient}>
                  {consult.case?.patient.name}
                </div>
                <div className={styles.consultProvider}>
                  {consult.provider} • {consult.duration} min
                </div>
                {consult.meetingLink && (
                  <a
                    href={consult.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.meetingLink}
                  >
                    Join Meeting
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Auto-Reply Tab */}
      {activeTab === 'autoReply' && (
        <div className={styles.content}>
          <div className={styles.contentHeader}>
            <h2>Auto-Reply Rules</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowAutoReplyForm(!showAutoReplyForm)}
            >
              {showAutoReplyForm ? 'Cancel' : '+ Create Rule'}
            </button>
          </div>

          {showAutoReplyForm && (
            <form onSubmit={handleCreateAutoReply} className={styles.form}>
              <div className={styles.formGroup}>
                <label>Rule Name *</label>
                <input
                  type="text"
                  value={autoReplyForm.name}
                  onChange={(e) =>
                    setAutoReplyForm({ ...autoReplyForm, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Keywords (trigger words) *</label>
                <div className={styles.keywordInput}>
                  <input
                    type="text"
                    value={autoReplyForm.keywordInput}
                    onChange={(e) =>
                      setAutoReplyForm({
                        ...autoReplyForm,
                        keywordInput: e.target.value,
                      })
                    }
                    placeholder="Type keyword and press Enter"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addKeyword();
                      }
                    }}
                  />
                  <button type="button" onClick={addKeyword}>
                    Add
                  </button>
                </div>
                <div className={styles.keywords}>
                  {autoReplyForm.keywords.map((kw, i) => (
                    <span key={i} className={styles.keyword}>
                      {kw}
                      <button
                        type="button"
                        onClick={() =>
                          setAutoReplyForm({
                            ...autoReplyForm,
                            keywords: autoReplyForm.keywords.filter(
                              (_, idx) => idx !== i
                            ),
                          })
                        }
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Reply Message *</label>
                <textarea
                  value={autoReplyForm.replyMessage}
                  onChange={(e) =>
                    setAutoReplyForm({
                      ...autoReplyForm,
                      replyMessage: e.target.value,
                    })
                  }
                  rows={4}
                  required
                />
              </div>

              <button type="submit" className={styles.submitButton}>
                Create Auto-Reply
              </button>
            </form>
          )}

          <div className={styles.grid}>
            {autoReplyRules.map((rule) => (
              <div key={rule.id} className={styles.card}>
                <h3>{rule.name}</h3>
                <div className={styles.keywords}>
                  {rule.keywords.slice(0, 3).map((kw, i) => (
                    <span key={i} className={styles.keyword}>
                      {kw}
                    </span>
                  ))}
                  {rule.keywords.length > 3 && (
                    <span className={styles.keyword}>+{rule.keywords.length - 3}</span>
                  )}
                </div>
                <div className={styles.replyPreview}>{rule.replyMessage}</div>
                <div className={styles.stats}>Used: {rule.usageCount} times</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Channel Tracking Tab */}
      {activeTab === 'tracking' && (
        <div className={styles.content}>
          <h2>Multi-Channel Message Tracking</h2>
          <div className={styles.trackingStats}>
            <div className={styles.trackingCard}>
              <div className={styles.trackingIcon}>📧</div>
              <div className={styles.trackingValue}>
                {templates.reduce((sum, t) => sum + t.usageCount, 0)}
              </div>
              <div className={styles.trackingLabel}>Email Messages</div>
            </div>
            <div className={styles.trackingCard}>
              <div className={styles.trackingIcon}>📱</div>
              <div className={styles.trackingValue}>-</div>
              <div className={styles.trackingLabel}>SMS Sent</div>
            </div>
            <div className={styles.trackingCard}>
              <div className={styles.trackingIcon}>💬</div>
              <div className={styles.trackingValue}>-</div>
              <div className={styles.trackingLabel}>WhatsApp</div>
            </div>
            <div className={styles.trackingCard}>
              <div className={styles.trackingIcon}>⚡</div>
              <div className={styles.trackingValue}>
                {automations.reduce((sum, a) => sum + a.executionCount, 0)}
              </div>
              <div className={styles.trackingLabel}>Automated</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

