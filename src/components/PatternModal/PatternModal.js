import React, { useState, useEffect } from 'react';
import './PatternModal.css';

const EVENT_COLORS = ['#4285f4', '#d50000', '#0f9d58', '#f4b400', '#8e24aa']; 
const DAYS_OF_WEEK = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
];

function PatternModal({ isOpen, onClose, onSave }) {
  const [patternName, setPatternName] = useState('');
  const [selectedColor, setSelectedColor] = useState(EVENT_COLORS[0]);
  const [tasks, setTasks] = useState([]);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setPatternName('');
      setSelectedColor(EVENT_COLORS[0]);
      setTasks([{ id: Date.now(), dayOffset: 1, title: '', startTime: '09:00', endTime: '10:00' }]);
    }
  }, [isOpen]);

  // A11y: Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddTask = () => {
    setTasks([...tasks, { id: Date.now(), dayOffset: 1, title: '', startTime: '09:00', endTime: '10:00' }]);
  };

  const handleRemoveTask = (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const handleTaskChange = (taskId, field, value) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, [field]: value } : t));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patternName.trim()) return;

    // Filter out empty tasks
    const cleanTasks = tasks
      .filter(t => t.title.trim() !== '')
      .map(t => ({
        dayOffset: Number(t.dayOffset),
        title: t.title,
        startTime: t.startTime,
        endTime: t.endTime,
        color: selectedColor 
      }));

    if (cleanTasks.length === 0) {
      alert("Please add at least one valid task with a title.");
      return;
    }

    // FIX: Time Validation to prevent layout algorithm breaks!
    const hasInvalidTimes = cleanTasks.some(t => t.startTime >= t.endTime);
    if (hasInvalidTimes) {
      alert("Please ensure all tasks have an end time that comes after the start time.");
      return;
    }

    onSave({
      id: `pat-custom-${Date.now()}`,
      name: patternName,
      color: selectedColor,
      tasks: cleanTasks
    });
    
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="pattern-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create Weekly Template</h2>
          <button type="button" className="close-icon" onClick={onClose} aria-label="Close modal">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-body pattern-modal-body">
          <input 
            type="text" 
            placeholder="Template Name (e.g. Study Week)" 
            className="title-input pattern-title"
            value={patternName}
            onChange={(e) => setPatternName(e.target.value)}
            required
            autoFocus
          />

          <div className="tasks-container">
            <div className="tasks-header">
              <span>Tasks</span>
              <button type="button" className="add-task-btn" onClick={handleAddTask}>+ Add Task</button>
            </div>
            
            <div className="tasks-list">
              {tasks.length === 0 ? (
                <p className="empty-tasks-text">No tasks added. Click "+ Add Task" to begin.</p>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="task-row">
                    <select 
                      value={task.dayOffset} 
                      onChange={(e) => handleTaskChange(task.id, 'dayOffset', e.target.value)}
                      className="task-input select-day"
                      aria-label="Select day of week"
                    >
                      {DAYS_OF_WEEK.map(day => <option key={day.value} value={day.value}>{day.label}</option>)}
                    </select>
                    
                    <input 
                      type="text" 
                      placeholder="Task name" 
                      value={task.title} 
                      onChange={(e) => handleTaskChange(task.id, 'title', e.target.value)}
                      className="task-input title-flex"
                      required
                      aria-label="Task name"
                    />
                    
                    <input 
                      type="time" 
                      value={task.startTime} 
                      onChange={(e) => handleTaskChange(task.id, 'startTime', e.target.value)}
                      className="task-input time-input"
                      required
                      aria-label="Start time"
                    />
                    
                    <span className="time-separator-dash">-</span>
                    
                    <input 
                      type="time" 
                      value={task.endTime} 
                      onChange={(e) => handleTaskChange(task.id, 'endTime', e.target.value)}
                      className="task-input time-input"
                      required
                      aria-label="End time"
                    />
                    
                    <button 
                      type="button" 
                      className="remove-task-btn" 
                      onClick={() => handleRemoveTask(task.id)}
                      aria-label="Remove task"
                    >
                      &times;
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="color-picker" style={{ marginTop: '24px' }}>
            {EVENT_COLORS.map(color => (
              <div 
                key={color} 
                className={`color-circle ${selectedColor === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => setSelectedColor(color)}
                role="button"
                tabIndex={0}
                aria-label={`Select color ${color}`}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedColor(color)}
              >
                {selectedColor === color && <span className="checkmark">✓</span>}
              </div>
            ))}
          </div>

          <div className="modal-footer">
            <button type="submit" className="save-btn">Save Template</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PatternModal;