import React, { useState, useEffect } from 'react';
import './MiniCalendar.css';
import { generateMonthGrid } from '../../calendarUtils'; 

const DAYS_OF_WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function MiniCalendar({ selectedDate, onSelectDate }) {
  const [miniDate, setMiniDate] = useState(new Date());

  // SYNC FIX: If the selectedDate prop changes (from the main dashboard),
  // update the mini calendar's view to match that month.
  useEffect(() => {
    if (selectedDate) {
      const [y, m, d] = selectedDate.split('-');
      // Only change the view if the selected date is in a different month/year
      if (Number(y) !== miniDate.getFullYear() || Number(m) - 1 !== miniDate.getMonth()) {
        setMiniDate(new Date(y, m - 1, 1));
      }
    }
  }, [selectedDate, miniDate]);

  const handlePrev = () => setMiniDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  const handleNext = () => setMiniDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));

  const year = miniDate.getFullYear();
  const month = miniDate.getMonth();
  const gridCells = generateMonthGrid(year, month);

  const monthName = miniDate.toLocaleDateString('default', { month: 'long', year: 'numeric' });

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const handleDaySelect = (dateStr) => {
    if (onSelectDate) onSelectDate(dateStr);
  };

  return (
    <div className="mini-calendar" aria-label="Mini Calendar">
      <div className="mini-header">
        <span className="mini-month-title" aria-live="polite">{monthName}</span>
        <div className="mini-nav">
          <button className="mini-icon-btn" onClick={handlePrev} aria-label="Previous month">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button className="mini-icon-btn" onClick={handleNext} aria-label="Next month">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>
      </div>

      <div className="mini-days-row" aria-hidden="true">
        {DAYS_OF_WEEK.map((day, i) => (
          <div key={i} className="mini-day-name">{day}</div>
        ))}
      </div>

      <div className="mini-grid" role="grid">
        {gridCells.map((cell, index) => {
          let cellM = month;
          let cellY = year;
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
          
          const isToday = todayStr === cellDateStr;
          const isSelected = selectedDate === cellDateStr; 

          return (
            <div 
              key={index} 
              className={`mini-cell ${cell.isCurrentMonth ? '' : 'mini-faded'}`}
              role="gridcell"
            >
              <div 
                className={`mini-day-number ${isToday ? 'mini-today' : ''} ${isSelected && !isToday ? 'mini-selected' : ''}`}
                onClick={() => handleDaySelect(cellDateStr)}
                onKeyDown={(e) => {
                  // A11y: Allow keyboard users to select a date
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleDaySelect(cellDateStr);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={new Date(cellDateStr + 'T00:00:00').toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
                aria-current={isToday ? 'date' : undefined}
                aria-pressed={isSelected}
              >
                {cell.day}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MiniCalendar;