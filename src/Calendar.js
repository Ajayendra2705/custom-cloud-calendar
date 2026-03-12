import React, { useState, useEffect } from 'react';
import './Calendar.css'; 

// IMPORT FIREBASE TOOLS
import { auth, db, logInWithGoogle, logOut } from './firebase'; 
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore'; 

import CalendarHeader from './components/GridComponents/CalendarHeader/CalendarHeader';
import Sidebar from './components/Sidebar/Sidebar';
import DaysRow from './components/GridComponents/DaysRow/DaysRow';
import MonthGrid from './components/GridComponents/MonthGrid/MonthGrid';
import DayView from './components/GridComponents/DayView/DayView'; 
import EventModal from './components/EventModal/EventsModal';
import PatternModal from './components/PatternModal/PatternModal';

const formatDateString = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const DEFAULT_PATTERNS = [{
  id: 'pat-1', name: 'Gym Routine', color: '#d50000',
  tasks: [
    { dayOffset: 1, title: 'Upper Body', startTime: '07:00', endTime: '08:30', color: '#d50000' },
    { dayOffset: 3, title: 'Lower Body', startTime: '07:00', endTime: '08:30', color: '#d50000' },
    { dayOffset: 5, title: 'Cardio & Core', startTime: '07:00', endTime: '08:00', color: '#d50000' }
  ]
}];

function Calendar() {
  // --- AUTH & DB STATE ---
  const [user, setUser] = useState(null);
  const [isDbLoading, setIsDbLoading] = useState(true); 

  // --- UI STATE ---
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentView, setCurrentView] = useState('month'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPatternModalOpen, setIsPatternModalOpen] = useState(false); 

  // --- DATA STATE ---
  const [events, setEvents] = useState([]);
  const [patterns, setPatterns] = useState(DEFAULT_PATTERNS);

  // --- FIREBASE: LOAD DATA ON LOGIN ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // 1. FREEZE SAVING IMMEDIATELY before doing anything else
        setIsDbLoading(true); 
        setUser(currentUser);
        
        try {
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            // Existing user: Load their data
            const data = docSnap.data();
            setEvents(data.events || []);
            setPatterns(data.patterns || DEFAULT_PATTERNS);
          } else {
            // Brand new user: Setup default profile
            setEvents([]);
            setPatterns(DEFAULT_PATTERNS);
            await setDoc(docRef, { events: [], patterns: DEFAULT_PATTERNS });
          }
        } catch (error) {
          console.error("Error fetching data:", error);
        } finally {
          // 2. UNFREEZE SAVING (data is fully loaded onto the screen)
          setIsDbLoading(false); 
        }
      } else {
        // Logged out: Clear data and lock state to prevent accidental saves
        setIsDbLoading(true);
        setUser(null);
        setEvents([]);
        setPatterns(DEFAULT_PATTERNS);
        setIsDbLoading(false);
      }
    });
    
    return () => unsubscribe();
  }, []);

  // --- FIREBASE: SAVE DATA ON CHANGE ---
  useEffect(() => {
    // Only save if the user is logged in AND we are totally finished loading
    if (user && !isDbLoading) {
      const saveData = async () => {
        try {
          await setDoc(doc(db, "users", user.uid), {
            events: events,
            patterns: patterns
          });
        } catch (error) {
          console.error("Error saving data:", error);
        }
      };
      saveData();
    }
  }, [events, patterns, user, isDbLoading]);

  // --- NAVIGATION HANDLERS ---
  const handleToday = () => setCurrentDate(new Date());

  const handleLogoClick = () => {
    setCurrentDate(new Date());
    setCurrentView('month');
  };

  const handlePrev = () => {
    setCurrentDate(prev => currentView === 'month' 
      ? new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
      : new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 1)
    );
  };

  const handleNext = () => {
    setCurrentDate(prev => currentView === 'month' 
      ? new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
      : new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1)
    );
  };

  // --- SELECTION HANDLERS ---
  const handleMonthDaySelect = (dateStr) => { 
    setSelectedDate(dateStr); 
    const [y, m, d] = dateStr.split('-');
    setCurrentDate(new Date(y, m - 1, d)); 
    setCurrentView('day'); 
  };

  const handleDayGridSelect = (dateStr) => {
    if (!user) {
      alert("Please sign in to create events!");
      return;
    }
    setSelectedDate(dateStr);
    setIsModalOpen(true);
  };

  const handleSidebarCreate = () => {
    if (!user) {
      alert("Please sign in to create events!");
      return;
    }
    handleDayGridSelect(formatDateString(new Date()));
  };

  const handleMiniCalendarSelect = (dateStr) => {
    setSelectedDate(dateStr);
    const [y, m, d] = dateStr.split('-');
    setCurrentDate(new Date(y, m - 1, d)); 
  };

  // --- EVENT CRUD ---
  const addEvent = (newEvent) => {
    if (!newEvent.recurrence || newEvent.recurrence === 'none') {
      const startDayObj = new Date(`${newEvent.startDateStr}T00:00:00`);
      const endDayObj = new Date(`${newEvent.endDateStr}T00:00:00`);
      const durationDays = Math.round((endDayObj - startDayObj) / (1000 * 60 * 60 * 24));

      if (durationDays > 0) {
        const generatedEvents = [];
        const originalStart = new Date(newEvent.start);
        const originalEnd = new Date(newEvent.end);

        for (let i = 0; i <= durationDays; i++) {
          const currentDay = new Date(startDayObj);
          currentDay.setDate(currentDay.getDate() + i);
          
          const dateStr = formatDateString(currentDay);
          const instanceStart = new Date(currentDay);
          instanceStart.setHours(originalStart.getHours(), originalStart.getMinutes());
          const instanceEnd = new Date(currentDay);
          instanceEnd.setHours(originalEnd.getHours(), originalEnd.getMinutes());

          generatedEvents.push({
            ...newEvent,
            id: `${newEvent.id}-${i}`, 
            date: dateStr,
            startDateStr: dateStr,
            endDateStr: dateStr, 
            start: instanceStart.toISOString(),
            end: instanceEnd.toISOString()
          });
        }
        setEvents([...events, ...generatedEvents]);
      } else {
        setEvents([...events, newEvent]);
      }
    } else {
      const generatedEvents = [];
      const instances = newEvent.recurrence === 'daily' ? 30 : newEvent.recurrence === 'weekly' ? 52 : 12; 
      const startDayObj = new Date(`${newEvent.startDateStr}T00:00:00`);
      const endDayObj = new Date(`${newEvent.endDateStr}T00:00:00`);
      const durationDays = Math.round((endDayObj - startDayObj) / (1000 * 60 * 60 * 24));

      for (let i = 0; i < instances; i++) {
        const instanceStart = new Date(newEvent.start);
        const instanceEnd = new Date(newEvent.end);
        const instEndDayObj = new Date(newEvent.startDateStr + 'T00:00:00');

        if (newEvent.recurrence === 'daily') {
          instanceStart.setDate(instanceStart.getDate() + i);
          instanceEnd.setDate(instanceEnd.getDate() + i);
          instEndDayObj.setDate(instEndDayObj.getDate() + i + durationDays);
        } else if (newEvent.recurrence === 'weekly') {
          instanceStart.setDate(instanceStart.getDate() + (i * 7));
          instanceEnd.setDate(instanceEnd.getDate() + (i * 7));
          instEndDayObj.setDate(instEndDayObj.getDate() + (i * 7) + durationDays);
        } else if (newEvent.recurrence === 'monthly') {
          instanceStart.setMonth(instanceStart.getMonth() + i);
          instanceEnd.setMonth(instanceEnd.getMonth() + i);
          instEndDayObj.setMonth(instEndDayObj.getMonth() + i);
          instEndDayObj.setDate(instEndDayObj.getDate() + durationDays);
        }

        generatedEvents.push({
          ...newEvent,
          id: `${newEvent.id}-${i}`, 
          start: instanceStart.toISOString(),
          end: instanceEnd.toISOString(),
          date: formatDateString(instanceStart),
          startDateStr: formatDateString(instanceStart),
          endDateStr: formatDateString(instEndDayObj)
        });
      }
      setEvents([...events, ...generatedEvents]);
    }
    setIsModalOpen(false); 
  };
  
  const deleteEvent = (eventId) => setEvents(events.filter(e => e.id !== eventId));

  const moveEvent = (eventId, newDateStr) => {
    setEvents(events.map(event => {
      if (event.id === eventId) {
        const oldStart = new Date(event.startDateStr || event.date);
        const newStart = new Date(newDateStr);
        const diffDays = Math.round((newStart - oldStart) / (1000 * 60 * 60 * 24));

        const updatedEndDay = new Date(event.endDateStr || event.date);
        updatedEndDay.setDate(updatedEndDay.getDate() + diffDays);
        const updatedStart = new Date(event.start);
        updatedStart.setDate(updatedStart.getDate() + diffDays);
        const updatedEnd = new Date(event.end);
        updatedEnd.setDate(updatedEnd.getDate() + diffDays);

        return {
          ...event,
          date: newDateStr, 
          startDateStr: newDateStr,
          endDateStr: formatDateString(updatedEndDay),
          start: updatedStart.toISOString(),
          end: updatedEnd.toISOString()
        };
      }
      return event;
    }));
  };

  const applyPattern = (patternId, droppedDateStr) => {
    const pattern = patterns.find(p => p.id === patternId);
    if (!pattern) return;

    const droppedDate = new Date(`${droppedDateStr}T00:00:00`);
    const sunday = new Date(droppedDate);
    sunday.setDate(sunday.getDate() - droppedDate.getDay()); 

    const generatedEvents = pattern.tasks.map((task, index) => {
      const taskDate = new Date(sunday);
      taskDate.setDate(taskDate.getDate() + task.dayOffset);
      const dateStr = formatDateString(taskDate);

      return {
        id: `pat-evt-${Date.now()}-${index}`, 
        title: task.title,
        date: dateStr,
        startDateStr: dateStr,
        endDateStr: dateStr,
        start: new Date(`${dateStr}T${task.startTime}`).toISOString(),
        end: new Date(`${dateStr}T${task.endTime}`).toISOString(),
        color: task.color
      };
    });

    setEvents([...events, ...generatedEvents]);
  };

  const handleAddPattern = (newPattern) => setPatterns([...patterns, newPattern]);
  const handleDeletePattern = (patternId) => setPatterns(patterns.filter(p => p.id !== patternId));

  return (
    <div className="app-container">
      <CalendarHeader 
        currentDate={currentDate} 
        onPrev={handlePrev} 
        onNext={handleNext} 
        onToday={handleToday}
        currentView={currentView}       
        onViewChange={setCurrentView}   
        onLogoClick={handleLogoClick}
        user={user}
        onLogin={logInWithGoogle}
        onLogout={logOut}
      />
      
      <div className="main-content">
        <Sidebar 
          onCreateClick={handleSidebarCreate} 
          selectedDate={selectedDate}
          onSelectDate={handleMiniCalendarSelect}
          patterns={patterns} 
          onCreatePatternClick={() => setIsPatternModalOpen(true)}
          onDeletePattern={handleDeletePattern}
        />
        
        <div className="calendar-wrapper">
          {currentView === 'month' ? (
            <>
              <DaysRow currentDate={currentDate} />
              <MonthGrid 
                currentDate={currentDate}
                selectedDate={selectedDate}
                onSelectDate={handleMonthDaySelect}
                events={events}
                onDeleteEvent={deleteEvent}
                onMoveEvent={moveEvent} 
                onApplyPattern={applyPattern} 
              />
            </>
          ) : (
            <DayView 
              currentDate={currentDate} 
              events={events} 
              onSelectDate={handleDayGridSelect} 
              onDeleteEvent={deleteEvent}    
            />
          )}
        </div>
      </div>

      <EventModal 
        isOpen={isModalOpen}
        selectedDate={selectedDate}
        onClose={() => setIsModalOpen(false)}
        onSave={addEvent}
      />

      <PatternModal 
        isOpen={isPatternModalOpen}
        onClose={() => setIsPatternModalOpen(false)}
        onSave={handleAddPattern}
      />
    </div>
  );
}

export default Calendar;