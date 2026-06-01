'use client';

import React from 'react';
import { Task } from '../services/api';

interface TaskCardProps {
  task: Task;
  onUpdateStatus: (taskId: number, newStatus: string) => void;
  onDelete: (taskId: number) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdateStatus, onDelete }) => {
  const isOverdue = () => {
    if (!task.due_date || task.status === 'Done') return false;
    const today = new Date().toISOString().split('T')[0];
    return task.due_date < today;
  };

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case 'High': return 'high';
      case 'Medium': return 'medium';
      case 'Low': return 'low';
      default: return 'medium';
    }
  };

  const getTypeClass = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'bug': return 'bug';
      case 'feature': return 'feature';
      case 'personal': return 'personal';
      default: return 'simple';
    }
  };

  return (
    <div className="task-card">
      <div className="task-card-header">
        <span className={`task-type-badge ${getTypeClass(task.task_type)}`}>
          {task.task_type || 'Simple'}
        </span>
        <span className={`task-priority-badge ${getPriorityClass(task.priority)}`}>
          {task.priority}
        </span>
      </div>

      <h3 className="task-title">{task.title}</h3>
      <p className="task-description">{task.description}</p>

      {/* Factory Specific Details Render */}
      {task.task_type === 'Bug' && task.reproduction_steps && (
        <div className="factory-detail-box bug">
          <div className="factory-detail-title">🐛 Reproduction Steps</div>
          <div className="factory-detail-text">{task.reproduction_steps}</div>
        </div>
      )}

      {task.task_type === 'Feature' && task.acceptance_criteria && (
        <div className="factory-detail-box feature">
          <div className="factory-detail-title">🚀 Acceptance Criteria</div>
          <div className="factory-detail-text">{task.acceptance_criteria}</div>
        </div>
      )}

      {task.task_type === 'Personal' && task.personal_notes && (
        <div className="factory-detail-box personal">
          <div className="factory-detail-title">👤 Personal Notes</div>
          <div className="factory-detail-text">{task.personal_notes}</div>
        </div>
      )}

      {/* Decorator Details Render */}
      {task.tags && task.tags.length > 0 && (
        <div className="task-tags-container">
          {task.tags.map((tag, idx) => (
            <span key={idx} className="task-tag">#{tag}</span>
          ))}
        </div>
      )}

      {task.notes && (
        <div className="task-notes">
          📝 {task.notes}
        </div>
      )}

      {task.attachments && task.attachments.length > 0 && (
        <div className="task-attachments">
          {task.attachments.map((link, idx) => (
            <a 
              key={idx} 
              href={link.startsWith('http') ? link : `https://${link}`} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="task-attachment-link"
            >
              🔗 {link}
            </a>
          ))}
        </div>
      )}

      <div className="task-card-footer">
        <div className={`task-due-date ${isOverdue() ? 'urgent' : ''}`}>
          📅 {task.due_date || 'No Date'} {isOverdue() && '(Overdue)'}
        </div>
        <div className="task-assignee">
          👤 {task.assignee}
        </div>
      </div>

      <div className="task-actions">
        {task.status !== 'Todo' && (
          <button 
            className="task-action-btn" 
            title="Move to Todo"
            onClick={() => onUpdateStatus(task.id, 'Todo')}
          >
            ← Todo
          </button>
        )}
        {task.status !== 'In Progress' && (
          <button 
            className="task-action-btn" 
            title="Move to In Progress"
            onClick={() => onUpdateStatus(task.id, 'In Progress')}
          >
            ⚡ Work
          </button>
        )}
        {task.status !== 'Done' && (
          <button 
            className="task-action-btn" 
            title="Move to Done"
            onClick={() => onUpdateStatus(task.id, 'Done')}
          >
            ✓ Done →
          </button>
        )}
        <button 
          className="task-action-btn delete" 
          title="Delete Task"
          onClick={() => onDelete(task.id)}
        >
          🗑️
        </button>
      </div>
    </div>
  );
};
export default TaskCard;
