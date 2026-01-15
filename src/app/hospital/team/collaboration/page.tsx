'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './collaboration.module.css';

interface InternalNote {
  id: string;
  content: string;
  noteType: string;
  priority: string;
  isPinned: boolean;
  isHandover: boolean;
  authorId: string;
  mentions: string[];
  attachments: any[];
  reactions: Record<string, string>;
  readBy: string[];
  case?: {
    id: string;
    patient: {
      name: string;
    };
  };
  createdAt: string;
  replies: InternalNote[];
}

interface TeamTask {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  assignedTo: string;
  assignedBy: string;
  dueDate?: string;
  checklist: Array<{ item: string; completed: boolean }>;
  watchers: string[];
  tags: string[];
  case?: {
    id: string;
    patient: {
      name: string;
    };
  };
  createdAt: string;
}

interface TeamActivity {
  id: string;
  activityType: string;
  title: string;
  description?: string;
  performedBy: string;
  targetUser?: string;
  createdAt: string;
}

function TeamCollaborationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get('tab') || 'notes';

  const [activeTab, setActiveTab] = useState<'notes' | 'tasks' | 'activity' | 'handovers'>(
    initialTab as any
  );
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [activities, setActivities] = useState<TeamActivity[]>([]);
  const [loading, setLoading] = useState(true);

  // Note form
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteForm, setNoteForm] = useState({
    content: '',
    caseId: '',
    noteType: 'GENERAL',
    priority: 'NORMAL',
    mentions: [] as string[],
    isHandover: false,
    handoverTo: '',
  });

  // Task form
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    caseId: '',
    priority: 'NORMAL',
    dueDate: '',
    tags: [] as string[],
  });

  // Reply form
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const noteTypes = ['GENERAL', 'HANDOVER', 'DISCUSSION', 'ALERT', 'TASK'];
  const priorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

  useEffect(() => {
    if (activeTab === 'notes' || activeTab === 'handovers') {
      fetchNotes();
    } else if (activeTab === 'tasks') {
      fetchTasks();
    } else if (activeTab === 'activity') {
      fetchActivity();
    }
  }, [activeTab]);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTab === 'handovers') params.append('isHandover', 'true');

      const response = await fetch(`/api/hospital/team/notes?${params}`);
      const data = await response.json();

      if (response.ok) {
        setNotes(data.notes || []);
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/team/tasks');
      const data = await response.json();

      if (response.ok) {
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivity = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/team/activity');
      const data = await response.json();

      if (response.ok) {
        setActivities(data.activities || []);
      }
    } catch (error) {
      console.error('Error fetching activity:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/hospital/team/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteForm),
      });

      if (response.ok) {
        alert('Note created!');
        setShowNoteForm(false);
        setNoteForm({
          content: '',
          caseId: '',
          noteType: 'GENERAL',
          priority: 'NORMAL',
          mentions: [],
          isHandover: false,
          handoverTo: '',
        });
        fetchNotes();
      }
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/hospital/team/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskForm),
      });

      if (response.ok) {
        alert('Task created!');
        setShowTaskForm(false);
        setTaskForm({
          title: '',
          description: '',
          assignedTo: '',
          caseId: '',
          priority: 'NORMAL',
          dueDate: '',
          tags: [],
        });
        fetchTasks();
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleReact = async (noteId: string, emoji: string) => {
    try {
      await fetch(`/api/hospital/team/notes/${noteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'react', reaction: emoji }),
      });
      fetchNotes();
    } catch (error) {
      console.error('Error reacting:', error);
    }
  };

  const handlePinNote = async (noteId: string) => {
    try {
      await fetch(`/api/hospital/team/notes/${noteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'pin' }),
      });
      fetchNotes();
    } catch (error) {
      console.error('Error pinning:', error);
    }
  };

  const handleReply = async (parentNoteId: string) => {
    try {
      const response = await fetch('/api/hospital/team/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyContent,
          parentNoteId,
          noteType: 'DISCUSSION',
        }),
      });

      if (response.ok) {
        setReplyingTo(null);
        setReplyContent('');
        fetchNotes();
      }
    } catch (error) {
      console.error('Error replying:', error);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: string) => {
    try {
      await fetch(`/api/hospital/team/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'NOTE_CREATED':
        return '📝';
      case 'TASK_ASSIGNED':
        return '✅';
      case 'MENTION':
        return '💬';
      case 'HANDOVER':
        return '🔄';
      case 'FILE_SHARED':
        return '📎';
      default:
        return '📌';
    }
  };

  const pendingTasks = tasks.filter((t) => t.status === 'PENDING').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
  const handoverNotes = notes.filter((n) => n.isHandover).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Team Collaboration</h1>
          <p className={styles.subtitle}>Internal notes, tasks, and team communication</p>
        </div>
        <div className={styles.headerActions}>
          {activeTab === 'notes' || activeTab === 'handovers' ? (
            <button
              className={styles.addButton}
              onClick={() => setShowNoteForm(!showNoteForm)}
            >
              {showNoteForm ? 'Cancel' : '+ Add Note'}
            </button>
          ) : activeTab === 'tasks' ? (
            <button
              className={styles.addButton}
              onClick={() => setShowTaskForm(!showTaskForm)}
            >
              {showTaskForm ? 'Cancel' : '+ Create Task'}
            </button>
          ) : null}
        </div>
      </div>

      {/* Quick Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{notes.length}</div>
          <div className={styles.statLabel}>Total Notes</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.warning}`}>{pendingTasks}</div>
          <div className={styles.statLabel}>Pending Tasks</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.success}`}>{completedTasks}</div>
          <div className={styles.statLabel}>Completed Tasks</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.info}`}>{handoverNotes}</div>
          <div className={styles.statLabel}>Handovers</div>
        </div>
      </div>

      {/* Note Form */}
      {showNoteForm && (
        <form onSubmit={handleCreateNote} className={styles.form}>
          <h2>Create Internal Note</h2>
          <div className={styles.formGrid}>
            <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
              <label>Note Content *</label>
              <textarea
                value={noteForm.content}
                onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                rows={4}
                placeholder="Type your note here... Use @username to mention team members"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Case ID (optional)</label>
              <input
                type="text"
                value={noteForm.caseId}
                onChange={(e) => setNoteForm({ ...noteForm, caseId: e.target.value })}
                placeholder="Link to a specific case"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Note Type</label>
              <select
                value={noteForm.noteType}
                onChange={(e) => setNoteForm({ ...noteForm, noteType: e.target.value })}
              >
                {noteTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Priority</label>
              <select
                value={noteForm.priority}
                onChange={(e) => setNoteForm({ ...noteForm, priority: e.target.value })}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>
                <input
                  type="checkbox"
                  checked={noteForm.isHandover}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, isHandover: e.target.checked })
                  }
                />
                This is a handover note
              </label>
            </div>

            {noteForm.isHandover && (
              <div className={styles.formGroup}>
                <label>Handover To (User ID)</label>
                <input
                  type="text"
                  value={noteForm.handoverTo}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, handoverTo: e.target.value })
                  }
                  placeholder="User ID of person receiving handover"
                />
              </div>
            )}
          </div>

          <button type="submit" className={styles.submitButton}>
            Create Note
          </button>
        </form>
      )}

      {/* Task Form */}
      {showTaskForm && (
        <form onSubmit={handleCreateTask} className={styles.form}>
          <h2>Create Team Task</h2>
          <div className={styles.formGrid}>
            <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
              <label>Task Title *</label>
              <input
                type="text"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                required
                placeholder="What needs to be done?"
              />
            </div>

            <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
              <label>Description</label>
              <textarea
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                rows={3}
                placeholder="Additional details..."
              />
            </div>

            <div className={styles.formGroup}>
              <label>Assign To (User ID) *</label>
              <input
                type="text"
                value={taskForm.assignedTo}
                onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Case ID (optional)</label>
              <input
                type="text"
                value={taskForm.caseId}
                onChange={(e) => setTaskForm({ ...taskForm, caseId: e.target.value })}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Due Date</label>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className={styles.submitButton}>
            Create Task
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'notes' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          📝 Notes
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'tasks' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          ✅ Tasks
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'handovers' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('handovers')}
        >
          🔄 Handovers
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'activity' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          📊 Activity Feed
        </button>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Notes Tab */}
        {(activeTab === 'notes' || activeTab === 'handovers') && (
          <div className={styles.notesList}>
            {notes.map((note) => (
              <div
                key={note.id}
                className={`${styles.noteCard} ${note.isPinned ? styles.pinned : ''} ${
                  note.isHandover ? styles.handover : ''
                }`}
              >
                <div className={styles.noteHeader}>
                  <div>
                    {note.isPinned && <span className={styles.pinnedBadge}>📌 Pinned</span>}
                    {note.isHandover && (
                      <span className={styles.handoverBadge}>🔄 Handover</span>
                    )}
                    <span
                      className={`${styles.typeBadge} ${
                        styles[note.noteType.toLowerCase()]
                      }`}
                    >
                      {note.noteType}
                    </span>
                    <span
                      className={`${styles.priorityBadge} ${
                        styles[note.priority.toLowerCase()]
                      }`}
                    >
                      {note.priority}
                    </span>
                  </div>
                  <button
                    className={styles.pinButton}
                    onClick={() => handlePinNote(note.id)}
                  >
                    📌
                  </button>
                </div>

                {note.case && (
                  <div className={styles.noteCase}>
                    Case: {note.case.patient.name} ({note.case.id})
                  </div>
                )}

                <div className={styles.noteContent}>{note.content}</div>

                {note.attachments && note.attachments.length > 0 && (
                  <div className={styles.noteAttachments}>
                    {note.attachments.map((att, i) => (
                      <span key={i} className={styles.attachment}>
                        📎 {att.name}
                      </span>
                    ))}
                  </div>
                )}

                <div className={styles.noteFooter}>
                  <div className={styles.noteReactions}>
                    {Object.entries(note.reactions || {}).map(([userId, emoji]) => (
                      <span key={userId} className={styles.reaction}>
                        {emoji}
                      </span>
                    ))}
                    <button
                      className={styles.reactButton}
                      onClick={() => handleReact(note.id, '👍')}
                    >
                      👍
                    </button>
                    <button
                      className={styles.reactButton}
                      onClick={() => handleReact(note.id, '❤️')}
                    >
                      ❤️
                    </button>
                  </div>
                  <button
                    className={styles.replyButton}
                    onClick={() => setReplyingTo(note.id)}
                  >
                    💬 Reply ({note.replies?.length || 0})
                  </button>
                </div>

                {/* Replies */}
                {note.replies && note.replies.length > 0 && (
                  <div className={styles.replies}>
                    {note.replies.map((reply) => (
                      <div key={reply.id} className={styles.reply}>
                        <div className={styles.replyContent}>{reply.content}</div>
                        <div className={styles.replyTime}>
                          {new Date(reply.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Form */}
                {replyingTo === note.id && (
                  <div className={styles.replyForm}>
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Type your reply..."
                      rows={2}
                    />
                    <div className={styles.replyActions}>
                      <button
                        className={styles.submitButton}
                        onClick={() => handleReply(note.id)}
                      >
                        Send Reply
                      </button>
                      <button
                        className={styles.cancelButton}
                        onClick={() => setReplyingTo(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {notes.length === 0 && (
              <div className={styles.empty}>
                <p>No notes yet. Create your first note above!</p>
              </div>
            )}
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className={styles.tasksList}>
            {tasks.map((task) => (
              <div key={task.id} className={styles.taskCard}>
                <div className={styles.taskHeader}>
                  <div>
                    <h3>{task.title}</h3>
                    {task.case && (
                      <div className={styles.taskCase}>
                        Case: {task.case.patient.name}
                      </div>
                    )}
                  </div>
                  <div className={styles.badges}>
                    <span
                      className={`${styles.priorityBadge} ${
                        styles[task.priority.toLowerCase()]
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span
                      className={`${styles.statusBadge} ${
                        styles[task.status.toLowerCase()]
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                </div>

                {task.description && (
                  <div className={styles.taskDescription}>{task.description}</div>
                )}

                {task.dueDate && (
                  <div className={styles.taskDueDate}>
                    📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                )}

                {task.tags && task.tags.length > 0 && (
                  <div className={styles.taskTags}>
                    {task.tags.map((tag, i) => (
                      <span key={i} className={styles.tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className={styles.taskFooter}>
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                    className={styles.statusSelect}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}

            {tasks.length === 0 && (
              <div className={styles.empty}>
                <p>No tasks yet. Create your first task above!</p>
              </div>
            )}
          </div>
        )}

        {/* Activity Feed */}
        {activeTab === 'activity' && (
          <div className={styles.activityList}>
            {activities.map((activity) => (
              <div key={activity.id} className={styles.activityItem}>
                <div className={styles.activityIcon}>{getActivityIcon(activity.activityType)}</div>
                <div className={styles.activityContent}>
                  <div className={styles.activityTitle}>{activity.title}</div>
                  {activity.description && (
                    <div className={styles.activityDescription}>{activity.description}</div>
                  )}
                  <div className={styles.activityTime}>
                    {new Date(activity.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}

            {activities.length === 0 && (
              <div className={styles.empty}>
                <p>No activity yet</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TeamCollaborationPage() {
  return (
    <Suspense fallback={<div className={styles.container}>Loading...</div>}>
      <TeamCollaborationPageContent />
    </Suspense>
  );
}

