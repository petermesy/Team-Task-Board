'use client';

import React, { useEffect, useState } from 'react';
import { apiService, Task, TaskCreatePayload } from '../services/api';
import TaskCard from './TaskCard';
import CreateTaskModal from './CreateTaskModal';

export const TaskBoard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sortBy, setSortBy] = useState<string>('');
  const [webhooks, setWebhooks] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async (sort?: string) => {
    try {
      setLoading(true);
      const data = await apiService.getTasks(sort);
      setTasks(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError('Could not load tasks. Ensure backend-api is running on http://localhost:8000.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWebhooks = async () => {
    try {
      const urls = await apiService.getWebhooks();
      setWebhooks(urls);
    } catch (err) {
      console.warn("Could not fetch webhook observers list:", err);
    }
  };

  useEffect(() => {
    fetchTasks(sortBy);
    fetchWebhooks();
    
    // Poll webhooks & tasks list periodically to show realtime additions
    const interval = setInterval(() => {
      fetchTasks(sortBy);
      fetchWebhooks();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [sortBy]);

  const handleCreateTask = async (payload: TaskCreatePayload) => {
    try {
      await apiService.createTask(payload);
      fetchTasks(sortBy);
      fetchWebhooks();
    } catch (err) {
      alert('Error creating task.');
    }
  };

  const handleUpdateStatus = async (taskId: number, newStatus: string) => {
    const taskToUpdate = tasks.find(t => t.id === taskId);
    if (!taskToUpdate) return;

    try {
      // Build a payload matching TaskCreatePayload
      const payload: TaskCreatePayload = {
        title: taskToUpdate.title,
        description: taskToUpdate.description,
        due_date: taskToUpdate.due_date,
        priority: taskToUpdate.priority,
        assignee: taskToUpdate.assignee,
        status: newStatus,
        task_type: taskToUpdate.task_type,
        reproduction_steps: taskToUpdate.reproduction_steps,
        acceptance_criteria: taskToUpdate.acceptance_criteria,
        personal_notes: taskToUpdate.personal_notes,
        tags: taskToUpdate.tags,
        notes: taskToUpdate.notes,
        attachments: taskToUpdate.attachments,
      };

      await apiService.updateTask(taskId, payload);
      fetchTasks(sortBy);
    } catch (err) {
      alert('Error updating task status.');
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await apiService.deleteTask(taskId);
      fetchTasks(sortBy);
    } catch (err) {
      alert('Error deleting task.');
    }
  };

  const columns = [
    { title: '📋 To Do', status: 'Todo' },
    { title: '⚡ In Progress', status: 'In Progress' },
    { title: '✅ Done', status: 'Done' }
  ];

  return (
    <div className="app-container">
      <header>
        <div className="brand-section">
          <h1>📋 Team Task Board</h1>
          <p>Component-Based Development & Design Patterns Demonstration</p>
        </div>

        <div className="controls-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              SORT BY:
            </span>
            <select 
              className="select-input" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="">Default (Database Order)</option>
              <option value="due_date">📅 Due Date (Strategy)</option>
              <option value="urgency">🔥 Urgency Weight (Strategy)</option>
              <option value="assignee">👤 Assignee Name (Strategy)</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            ➕ Create Task
          </button>
        </div>
      </header>

      {error && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: 'var(--priority-high-text)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          fontWeight: 500,
          textAlign: 'center'
        }}>
          ⚠️ {error}
        </div>
      )}

      {loading && tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          Loading team task board...
        </div>
      ) : (
        <div className="board-grid">
          {columns.map(col => {
            const colTasks = tasks.filter(t => t.status === col.status);
            return (
              <div key={col.status} className="column">
                <div className="column-header">
                  <div className="column-title">{col.title}</div>
                  <span className="column-count">{colTasks.length}</span>
                </div>
                <div className="cards-container">
                  {colTasks.length === 0 ? (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '2rem 1rem', 
                      color: 'var(--text-muted)',
                      fontSize: '0.85rem',
                      border: '2px dashed rgba(255, 255, 255, 0.03)',
                      borderRadius: '8px'
                    }}>
                      No tasks
                    </div>
                  ) : (
                    colTasks.map(task => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        onUpdateStatus={handleUpdateStatus} 
                        onDelete={handleDeleteTask}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Webhook Observer visualization */}
      <div className="webhook-info-section">
        <div className="webhook-info-header">
          📡 Registered Webhook Observers (Distributed Observer Pattern)
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          The backend maintains this list of observer endpoints. When tasks are created or updated, 
          the backend publishes details to these endpoints in real time.
        </p>
        <div className="webhook-list">
          {webhooks.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
              No active webhook observers registered. Start the reminder-service to auto-register.
            </div>
          ) : (
            webhooks.map((url, idx) => (
              <div key={idx} className="webhook-item">{url} (Active Observer)</div>
            ))
          )}
        </div>
      </div>

      <CreateTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateTask}
      />
    </div>
  );
};
export default TaskBoard;
