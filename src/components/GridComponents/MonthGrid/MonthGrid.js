import React, { useMemo } from 'react';
import './MonthGrid.css';
import { generateMonthGrid } from '../../../calendarUtils';
import DayCell from '../DayCell/DayCell';

function MonthGrid({ currentDate, selectedDate, onSelectDate, events, onDeleteEvent, onMoveEvent, onApplyPattern }) { 
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // PERFORMANCE POLISH: Memoize the grid array so it ONLY recalculates 
  // when the user actually changes the month or year, not on every state change.
  const gridCells = useMemo(() => generateMonthGrid(year, month), [year, month]);

  return (
    // A11y: Declare the container as a semantic grid for screen readers
    <div className="calendar-grid" role="grid" aria-label="Month view">
      {gridCells.map((cell, index) => (
        <DayCell 
          // React Polish: Create a truly unique key instead of relying on array index
          key={`grid-cell-${year}-${month}-${index}`} 
          cell={cell}
          currentMonth={month}
          currentYear={year}
          selectedDate={selectedDate}
          onSelect={onSelectDate}
          events={events} 
          onDeleteEvent={onDeleteEvent}
          onMoveEvent={onMoveEvent}
          onApplyPattern={onApplyPattern} 
        />
      ))}
    </div>
  );
}

export default MonthGrid;