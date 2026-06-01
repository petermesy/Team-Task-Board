'use client';

import React, { useState } from 'react';
import { TaskCreatePayload } from '../services/api';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: TaskCreatePayload) => void;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState('Medium');
  const [assignee, setAssignee] = useState('');
  const [taskType, setTaskType] = useState('Simple');
  
  // Factory fields
  const [reproductionSteps, setReproductionSteps] = useState('');
  const [acceptanceCriteria, setAcceptanceCriteria] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');

  // Decorator fields
  const [tagsInput, setTagsInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [attachmentsInput, setAttachmentsInput] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      alert("Please fill in the title and description.");
      return;
    }

    const payload: TaskCreatePayload = {
      title,
      description,
      due_date: dueDate,
      priority,
      assignee: assignee || 'Unassigned',
      status: 'Todo',
      task_type: taskType
    };

    // Subclass specific fields
    if (taskType === 'Bug') {
      payload.reproduction_steps = reproductionSteps || 'None provided';
    } else if (taskType === 'Feature') {
      payload.acceptance_criteria = acceptanceCriteria || 'None provided';
    } else if (taskType === 'Personal') {
      payload.personal_notes = personalNotes;
    }

    // Decorator fields
    if (tagsInput.trim()) {
      payload.tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    }
    if (notesInput.trim()) {
      payload.notes = notesInput.trim();
    }
    if (attachmentsInput.trim()) {
      payload.attachments = attachmentsInput.split(',').map(link => link.trim()).filter(link => link.length > 0);
    }

    onSubmit(payload);
    
    // Reset Form
    setTitle('');
    setDescription('');
    setDueDate(new Date().toISOString().split('T')[0]);
    setPriority('Medium');
    setAssignee('');
    setTaskType('Simple');
    setReproductionSteps('');
    setAcceptanceCriteria('');
    setPersonalNotes('');
    setTagsInput('');
    setNotesInput('');
    setAttachmentsInput('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">🆕 Create Team Task</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Task Type (Factory Pattern)</label>
            <select 
              className="select-input" 
              value={taskType} 
              onChange={(e) => setTaskType(e.target.value)}
            >
              <option value="Simple">Simple Task</option>
              <option value="Bug">🐛 Bug Task (High Priority default)</option>
              <option value="Feature">🚀 Feature Task (Medium Priority default)</option>
              <option value="Personal">👤 Personal Task (Low Priority default)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Task Title</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Implement API validation" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea 
              className="form-input" 
              placeholder="Provide a detailed description of the task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input 
                type="date" 
                className="form-input" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Assignee</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Assignee name" 
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select 
              className="select-input" 
              value={priority} 
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Dynamic Factory Fields */}
          {taskType === 'Bug' && (
            <div className="form-group" style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '1rem', borderRadius: '8px' }}>
              <label className="form-label" style={{ color: 'var(--type-bug-bg)' }}>Bug Reproduction Steps</label>
              <textarea 
                className="form-input" 
                placeholder="1. Go to page X... 2. Click Y... 3. Observe crash" 
                value={reproductionSteps}
                onChange={(e) => setReproductionSteps(e.target.value)}
                rows={2}
              />
            </div>
          )}

          {taskType === 'Feature' && (
            <div className="form-group" style={{ backgroundColor: 'rgba(139, 92, 246, 0.05)', padding: '1rem', borderRadius: '8px' }}>
              <label className="form-label" style={{ color: 'var(--type-feature-bg)' }}>Feature Acceptance Criteria</label>
              <textarea 
                className="form-input" 
                placeholder="Scenario: Check authorization. Given a valid token, when page requests..." 
                value={acceptanceCriteria}
                onChange={(e) => setAcceptanceCriteria(e.target.value)}
                rows={2}
              />
            </div>
          )}

          {taskType === 'Personal' && (
            <div className="form-group" style={{ backgroundColor: 'rgba(6, 182, 212, 0.05)', padding: '1rem', borderRadius: '8px' }}>
              <label className="form-label" style={{ color: 'var(--type-personal-bg)' }}>Personal Notes</label>
              <textarea 
                className="form-input" 
                placeholder="e.g. Bring notes, coordinate with Abebe" 
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                rows={2}
              />
            </div>
          )}

          {/* Dynamic Decorator Fields */}
          <div style={{ margin: '1rem 0', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Optional Details (Decorator Pattern)</h4>
            
            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="frontend, bug-fix, ui" 
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Quick Notes</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Any side notes or logs" 
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Attachment Links (comma separated URLs)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="http://figma.com/design, http://github.com/PR" 
                value={attachmentsInput}
                onChange={(e) => setAttachmentsInput(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Task</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default CreateTaskModal;
