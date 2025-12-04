'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './collaboration.module.css';

interface InternalNote {
  id: string;
  content: string;
  noteType: string;
  priority: string;
  isPinned: boolean;
  authorId: string;
  author?: {
    name: string;
    email: string;
  };
  case?: {
    id: string;
    patient: {
      name: string;
    };
  };
  hospital: {
    id: string;
    name: string;
  };
  createdAt: string;
  mentions?: string[];
  replies?: InternalNote[];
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
  case?: {
    id: string;
    patient: {
      name: string;
    };
  };
  createdAt: string;
}

export default function AdminTeamCollaborationPage() {
  const router = useRouter();
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'notes' | 'tasks'>('notes');
  const [filters, setFilters] = useState({
    hospitalId: '',
    noteType: '',
    taskStatus: '',
  });

  useEffect(() => {
    fetchHospitals();
    fetchData();
  }, [filters, activeTab]);

  const fetchHospitals = async () => {
    try {
      const response = await fetch('/api/admin/hospitals');
      const data = await response.json();
      if (response.ok) {
        setHospitals(data.hospitals || []);
      }
    } catch (error) {
      console.error('Error fetching hospitals:', error);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);
      if (filters.noteType) params.append('noteType', filters.noteType);
      if (filters.taskStatus) params.append('taskStatus', filters.taskStatus);

      const [notesRes, tasksRes] = await Promise.all([
        fetch(`/api/admin/team/collaboration/notes?${params}`),
        fetch(`/api/admin/team/collaboration/tasks?${params}`),
      ]);

      const [notesData, tasksData] = await Promise.all([
        notesRes.json(),
        tasksRes.json(),
      ]);

      if (notesRes.ok) {
        setNotes(notesData.notes || []);
      }
      if (tasksRes.ok) {
        setTasks(tasksData.tasks || []);
      }
    } catch (error) {
      console.error('Error fetching collaboration data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return styles.urgent;
      case 'HIGH':
        return styles.high;
      case 'MEDIUM':
        return styles.medium;
      default:
        return styles.low;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return styles.completed;
      case 'IN_PROGRESS':
        return styles.inProgress;
      default:
        return styles.pending;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Team Collaboration</h1>
          <p className={styles.subtitle}>Platform-wide internal notes and task management</p>
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'notes' ? styles.active : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Internal Notes ({notes.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'tasks' ? styles.active : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          Team Tasks ({tasks.length})
        </button>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Hospital</label>
          <select
            value={filters.hospitalId}
            onChange={(e) => setFilters({ ...filters, hospitalId: e.target.value })}
          >
            <option value="">All Hospitals</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        {activeTab === 'notes' && (
          <div className={styles.filterGroup}>
            <label>Note Type</label>
            <select
              value={filters.noteType}
              onChange={(e) => setFilters({ ...filters, noteType: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="GENERAL">General</option>
              <option value="HANDOVER">Handover</option>
              <option value="DISCUSSION">Discussion</option>
              <option value="ALERT">Alert</option>
              <option value="TASK">Task</option>
            </select>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className={styles.filterGroup}>
            <label>Status</label>
            <select
              value={filters.taskStatus}
              onChange={(e) => setFilters({ ...filters, taskStatus: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}>Loading...</div>
      ) : (
        <>
          {activeTab === 'notes' && (
            <div className={styles.notesList}>
              {notes.map((note) => (
                <div key={note.id} className={`${styles.noteCard} ${note.isPinned ? styles.pinned : ''}`}>
                  {note.isPinned && <span className={styles.pinBadge}>📌 Pinned</span>}
                  <div className={styles.noteHeader}>
                    <div>
                      <h3>{note.noteType}</h3>
                      <p className={styles.author}>
                        {note.author?.name || 'Unknown'} • {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`${styles.priorityBadge} ${getPriorityColor(note.priority)}`}>
                      {note.priority}
                    </span>
                  </div>
                  <div className={styles.noteContent}>{note.content}</div>
                  {note.case && (
                    <div className={styles.caseLink}>
                      Case: {note.case.patient.name}
                    </div>
                  )}
                  <div className={styles.hospitalTag}>{note.hospital.name}</div>
                </div>
              ))}
              {notes.length === 0 && (
                <div className={styles.empty}>No notes found</div>
              )}
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className={styles.tasksList}>
              {tasks.map((task) => (
                <div key={task.id} className={styles.taskCard}>
                  <div className={styles.taskHeader}>
                    <h3>{task.title}</h3>
                    <span className={`${styles.statusBadge} ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                  {task.description && (
                    <p className={styles.taskDescription}>{task.description}</p>
                  )}
                  <div className={styles.taskMeta}>
                    <span className={`${styles.priorityBadge} ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span className={styles.dueDate}>
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    {task.case && (
                      <span className={styles.caseLink}>
                        Case: {task.case.patient.name}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className={styles.empty}>No tasks found</div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

