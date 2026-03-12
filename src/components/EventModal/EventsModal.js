import React, { useState, useEffect } from 'react';
import './EventModal.css';

const EVENT_COLORS = ['#4285f4', '#d50000', '#0f9d58', '#f4b400', '#8e24aa']; 

function EventModal({ isOpen, onClose, onSave, selectedDate }) {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(selectedDate || '');
  const [endDate, setEndDate] = useState(selectedDate || '');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [selectedColor, setSelectedColor] = useState(EVENT_COLORS[0]);
  const [recurrence, setRecurrence] = useState('none');
  const [error, setError] = useState(''); // NEW: Inline error state

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setStartDate(selectedDate);
      setEndDate(selectedDate);
      setStartTime('09:00');
      setEndTime('10:00');
      setSelectedColor(EVENT_COLORS[0]);
      setRecurrence('none'); 
      setError(''); // Clear errors on open
    }
  }, [isOpen, selectedDate]);

  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // --- SMART DATE & TIME ADJUSTMENT ---
  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    if (newStart > endDate) setEndDate(newStart);
    setError('');
  };

  const handleEndDateChange = (e) => {
    const newEnd = e.target.value;
    setEndDate(newEnd);
    if (newEnd < startDate) setStartDate(newEnd);
    setError('');
  };

  const handleStartTimeChange = (e) => {
    const newStartTime = e.target.value;
    setStartTime(newStartTime);
    
    // Auto-bump the end time by 1 hour if they overlap on the same day!
    if (startDate === endDate && newStartTime >= endTime) {
      const [hours, minutes] = newStartTime.split(':').map(Number);
      const newEndHours = String((hours + 1) % 24).padStart(2, '0');
      setEndTime(`${newEndHours}:${String(minutes).padStart(2, '0')}`);
    }
    setError('');
  };

  const handleEndTimeChange = (e) => {
    setEndTime(e.target.value);
    setError('');
  };

  // --- SUBMISSION ---
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please add a title.");
      return;
    }

    if (startDate === endDate && startTime >= endTime) {
      setError("End time must be after start time.");
      return;
    }
    
    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${endDate}T${endTime}`);

    onSave({
      id: Date.now().toString(), 
      title: title.trim(),
      date: startDate, 
      startDateStr: startDate, 
      endDateStr: endDate,     
      start: startDateTime.toISOString(), 
      end: endDateTime.toISOString(),
      color: selectedColor,
      recurrence 
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <button type="button" className="close-icon" onClick={onClose} aria-label="Close dialog">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-body">
          <input 
            type="text" 
            placeholder="Add title" 
            className="title-input"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(''); }}
            autoFocus
            aria-label="Event title"
          />
          
          <div className="datetime-row">
            <div className="time-inputs">
              <input type="date" value={startDate} onChange={handleStartDateChange} required aria-label="Start date" />
              <input type="time" value={startTime} onChange={handleStartTimeChange} required aria-label="Start time" />
            </div>
            
            <div className="time-separator">to</div>

            <div className="time-inputs">
              <input type="date" value={endDate} onChange={handleEndDateChange} required aria-label="End date" />
              <input type="time" value={endTime} onChange={handleEndTimeChange} required aria-label="End time" />
            </div>
            
            <div className="time-inputs" style={{ marginTop: '8px' }}>
              <select 
                className="recurrence-selector" 
                value={recurrence} 
                onChange={(e) => setRecurrence(e.target.value)}
                aria-label="Recurrence rule"
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily (Next 30 Days)</option>
                <option value="weekly">Weekly (Next 52 Weeks)</option>
                <option value="monthly">Monthly (Next 12 Months)</option>
              </select>
            </div>
          </div>

          <div className="color-picker" role="radiogroup" aria-label="Event color">
            {EVENT_COLORS.map(color => (
              <div 
                key={color} 
                className={`color-circle ${selectedColor === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => setSelectedColor(color)}
                role="radio"
                aria-checked={selectedColor === color}
                tabIndex={0}
                aria-label={`Select color ${color}`}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedColor(color)}
              >
                {selectedColor === color && <span className="checkmark" aria-hidden="true">✓</span>}
              </div>
            ))}
          </div>

          {/* NEW: Sleek inline error message */}
          {error && <div className="modal-error-text">{error}</div>}

          <div className="modal-footer">
            <button type="submit" className="save-btn">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EventModal;