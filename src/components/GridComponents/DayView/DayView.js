import React, { useEffect, useState } from 'react';
import './DayView.css';
import { calculateEventLayout } from '../../../utils/layoutAlgorithm';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const formatHour = (hour) => {
  if (hour === 0) return ''; 
  if (hour === 12) return '12 PM';
  return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
};

function DayView({ currentDate, events = [], onSelectDate, onDeleteEvent }) {
  const [now, setNow] = useState(new Date());

  // Real-time clock to move the red indicator line
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const currentDayStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;

  const dayEvents = events
    .filter(event => {
      const eStart = event.startDateStr || event.date;
      const eEnd = event.endDateStr || event.date;
      return currentDayStr >= eStart && currentDayStr <= eEnd;
    })
    .map(event => {
      const eStartStr = event.startDateStr || event.date;
      const eEndStr = event.endDateStr || event.date;

      let renderStart = new Date(event.start);
      let renderEnd = new Date(event.end);

      // Clamp events that span across multiple days into the 24-hour window
      if (currentDayStr > eStartStr) renderStart = new Date(`${currentDayStr}T00:00:00`);
      if (currentDayStr < eEndStr) renderEnd = new Date(`${currentDayStr}T23:59:59`);

      return {
        ...event,
        start: renderStart,
        end: renderEnd,
        isContinuedFromPast: currentDayStr > eStartStr,
        isContinuedToFuture: currentDayStr < eEndStr
      };
    });

  const layoutedEvents = calculateEventLayout(dayEvents);

  const isToday = 
    now.getFullYear() === currentDate.getFullYear() &&
    now.getMonth() === currentDate.getMonth() &&
    now.getDate() === currentDate.getDate();

  const currentMinuteOfDay = now.getHours() * 60 + now.getMinutes();
  const redLinePosition = `${(currentMinuteOfDay / 1440) * 100}%`;

  // Standardize time format to prevent layout breaking from localized strings
  const formatEventTime = (dateObj) => 
    dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const handleDelete = (e, id) => {
    e.stopPropagation();
    if (onDeleteEvent) onDeleteEvent(id);
  };

  const handleGridClick = () => {
    if (onSelectDate) onSelectDate(currentDayStr);
  };

  const handleGridKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleGridClick();
    }
  };

  return (
    <div className="day-view-container" role="region" aria-label="Daily view">
      <div className="time-column" aria-hidden="true">
        {HOURS.map((hour) => (
          <div key={`time-${hour}`} className="time-label">
            {formatHour(hour)}
          </div>
        ))}
      </div>

      <div 
        className="day-grid" 
        onClick={handleGridClick}
        onKeyDown={handleGridKeyDown}
        role="button"
        tabIndex={0}
        aria-label={`Create event on ${currentDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}`}
      >
        {HOURS.map((hour) => (
          <div key={`line-${hour}`} className="hour-line"></div>
        ))}

        {isToday && (
          <div className="current-time-line" style={{ top: redLinePosition }} aria-hidden="true">
            <div className="current-time-dot"></div>
          </div>
        )}

        {layoutedEvents.map((event) => {
          const timeString = event.isContinuedFromPast && event.isContinuedToFuture 
            ? "All Day" 
            : `${formatEventTime(event.start)} - ${formatEventTime(event.end)}`;

          return (
            <div 
              key={event.id} 
              className={`day-event ${event.isContinuedFromPast ? 'flat-top' : ''} ${event.isContinuedToFuture ? 'flat-bottom' : ''}`} 
              style={{ 
                ...event.style, // MAGIC: layoutAlgorithm handles top, height, left, and width now!
                backgroundColor: event.color || '#4285f4'
              }}
              onClick={(e) => e.stopPropagation()}
              tabIndex={0}
              role="article"
              aria-label={`Event: ${event.title}, from ${timeString}`}
            >
              <div className="day-event-header">
                <div className="day-event-title">{event.title}</div>
                <button 
                  className="day-delete-btn" 
                  onClick={(e) => handleDelete(e, event.id)}
                  aria-label={`Delete event ${event.title}`}
                  tabIndex={0}
                >
                  &times;
                </button>
              </div>
              <div className="day-event-time">
                {timeString}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DayView;