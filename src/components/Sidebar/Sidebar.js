import React from 'react';
import './Sidebar.css';
import MiniCalendar from './MiniCalendar';

function Sidebar({ onCreateClick, selectedDate, onSelectDate, patterns = [], onCreatePatternClick, onDeletePattern }) {
  return (
    <aside className="sidebar">
      <button className="create-btn" onClick={onCreateClick} aria-label="Create new event">
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
          <path fill="#34A853" d="M16 16v14h4V20z"></path>
          <path fill="#4285F4" d="M30 16H20l-4 4h14z"></path>
          <path fill="#FBBC05" d="M6 16v4h10l4-4z"></path>
          <path fill="#EA4335" d="M20 16V6h-4v14z"></path>
          <path fill="none" d="M0 0h36v36H0z"></path>
        </svg>
        <span>Create</span>
      </button>

      <MiniCalendar selectedDate={selectedDate} onSelectDate={onSelectDate} />

      {/* --- WEEKLY TEMPLATES HUB --- */}
      <div className="sidebar-section">
        <div className="sidebar-section-header">
          <h3 className="sidebar-section-title">Weekly Templates</h3>
          <button 
            className="add-pattern-btn"
            onClick={onCreatePatternClick}
            title="Create new template"
            aria-label="Create new template"
          >
            +
          </button>
        </div>
        <p className="sidebar-hint">Drag a pattern onto the grid</p>
        
        <div className="patterns-list">
          {patterns.length === 0 ? (
            <p className="empty-state-text">No templates yet. Create one!</p>
          ) : (
            patterns.map(pattern => (
              <div 
                key={pattern.id}
                className="pattern-drag-block"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'pattern', id: pattern.id }));
                }}
                style={{ borderLeftColor: pattern.color }}
                title={`Drag ${pattern.name} to calendar`}
              >
                <div className="pattern-info">
                  <div className="pattern-grip">⋮⋮</div>
                  <div className="pattern-name">{pattern.name}</div>
                </div>
                
                {/* Delete button appears on hover */}
                {onDeletePattern && (
                  <button 
                    className="delete-pattern-btn" 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePattern(pattern.id);
                    }}
                    aria-label={`Delete ${pattern.name} template`}
                  >
                    &times;
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- MY CALENDARS --- */}
      <div className="sidebar-section">
        <h3 className="sidebar-section-title">My calendars</h3>
        
        <label className="calendar-checkbox-label">
          <input type="checkbox" className="calendar-checkbox" defaultChecked />
          <span className="checkmark-box blue-box"></span>
          <span className="checkbox-text">Personal</span>
        </label>
        
        <label className="calendar-checkbox-label">
          <input type="checkbox" className="calendar-checkbox" defaultChecked />
          <span className="checkmark-box green-box"></span>
          <span className="checkbox-text">Work</span>
        </label>
        
        <label className="calendar-checkbox-label">
          <input type="checkbox" className="calendar-checkbox" defaultChecked />
          <span className="checkmark-box purple-box"></span>
          <span className="checkbox-text">Tasks</span>
        </label>
      </div>
    </aside>
  );
}

export default Sidebar;