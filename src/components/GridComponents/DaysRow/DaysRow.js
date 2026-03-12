import React from 'react';
import './DaysRow.css';

// Changed to Title Case to let CSS handle the capitalization
const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function DaysRow({ currentDate }) {
  const today = new Date();
  
  // LOGIC FIX: Check if the user is actually looking at the current month/year
  const isCurrentMonth = 
    currentDate &&
    today.getMonth() === currentDate.getMonth() &&
    today.getFullYear() === currentDate.getFullYear();

  const todayIndex = today.getDay();

  return (
    // A11y: Defined as a row for screen reader context
    <div className="days-row" role="row" aria-hidden="true">
      {DAYS_OF_WEEK.map((day, index) => {
        // Only highlight if it's the right day AND we are looking at the current month
        const isTodayColumn = isCurrentMonth && index === todayIndex;
        
        return (
          <div 
            key={day} 
            className={`day-name ${isTodayColumn ? 'today-name' : ''}`}
            role="columnheader"
          >
            {day}
          </div>
        );
      })}
    </div>
  );
}

export default DaysRow;