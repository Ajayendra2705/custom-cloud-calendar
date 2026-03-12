import React, { useState } from 'react';
import './DayCell.css';

function DayCell({ cell, currentMonth, currentYear, selectedDate, onSelect, events = [], onDeleteEvent, onMoveEvent, onApplyPattern }) {
  const [isDragOver, setIsDragOver] = useState(false);

  // --- DATE MATH ---
  let cellM = currentMonth;
  let cellY = currentYear;
  if (!cell.isCurrentMonth) {
    if (cell.day > 20) { 
      cellM -= 1; 
      if (cellM < 0) { cellM = 11; cellY -= 1; } 
    } else { 
      cellM += 1; 
      if (cellM > 11) { cellM = 0; cellY += 1; } 
    }
  }
  
  const cellDateStr = `${cellY}-${String(cellM + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
  
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  
  const isSelected = selectedDate === cellDateStr;
  const isToday = todayStr === cellDateStr; 

  // --- FILTER EVENTS ---
  const dayEvents = events
    .filter(event => {
      const eStart = event.startDateStr || event.date; 
      const eEnd = event.endDateStr || event.date;
      return cellDateStr >= eStart && cellDateStr <= eEnd;
    })
    .sort((a, b) => new Date(a.start) - new Date(b.start));

  // --- HANDLERS ---
  const handleCellClick = () => onSelect(cellDateStr);
  
  const handleCellKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(cellDateStr);
    }
  };

  const handleDelete = (e, id) => {
    e.stopPropagation(); 
    onDeleteEvent(id);
  };

  // --- DRAG AND DROP ---
  const handleDragStart = (e, eventId) => { 
    e.stopPropagation(); 
    e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'event', id: eventId })); 
  };
  
  const handleDragOver = (e) => e.preventDefault();
  const handleDragEnter = (e) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);
  
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const payloadString = e.dataTransfer.getData('text/plain');
    if (!payloadString) return;

    try {
      const payload = JSON.parse(payloadString);
      if (payload.type === 'pattern' && onApplyPattern) {
        onApplyPattern(payload.id, cellDateStr);
      } else if (payload.type === 'event' && onMoveEvent) {
        onMoveEvent(payload.id, cellDateStr);
      }
    } catch (err) {
      if (onMoveEvent) onMoveEvent(payloadString, cellDateStr);
    }
  };

  return (
    <div 
      onClick={handleCellClick}
      onKeyDown={handleCellKeyDown}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`cell ${cell.isCurrentMonth ? '' : 'faded'} ${isDragOver ? 'drag-over' : ''}`}
      role="gridcell"
      tabIndex={0}
      aria-selected={isSelected}
      aria-current={isToday ? 'date' : undefined}
      aria-label={`${new Date(`${cellDateStr}T00:00:00`).toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}, ${dayEvents.length} events`}
    >
      <div className="day-header" aria-hidden="true">
        <div className={`day-number ${isToday ? 'today-highlight' : ''}`}>
          {cell.day}
        </div>
      </div>
      
      <div className="events-container">
        {dayEvents.map(event => {
          const eStart = event.startDateStr || event.date;
          const eEnd = event.endDateStr || event.date;
          
          const isContinuedFromPast = cellDateStr > eStart;
          const isContinuedToFuture = cellDateStr < eEnd;

          return (
            <div 
              key={event.id} 
              className={`event-pill ${isContinuedFromPast ? 'continued-left' : ''} ${isContinuedToFuture ? 'continued-right' : ''}`}
              style={{ backgroundColor: event.color || '#4285f4' }} 
              draggable={true} 
              onDragStart={(e) => handleDragStart(e, event.id)}
              onClick={(e) => e.stopPropagation()} 
              tabIndex={0} // Allows keyboard users to focus the event
              aria-label={`Event: ${event.title}`}
            >
              <span className="event-title">
                {event.title}
              </span>
              
              {!isContinuedToFuture && (
                <button 
                  className="delete-btn" 
                  onClick={(e) => handleDelete(e, event.id)}
                  aria-label={`Delete event ${event.title}`}
                  tabIndex={0}
                >
                  &times;
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DayCell;