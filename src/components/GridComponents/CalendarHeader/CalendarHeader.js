import React from 'react';
import './CalendarHeader.css';

// NEW PROPS: user, onLogin, onLogout
function CalendarHeader({ currentDate, onPrev, onNext, onToday, currentView, onViewChange, onLogoClick, user, onLogin, onLogout }) {
  const getDisplayText = () => {
    const options = currentView === 'day' 
      ? { month: 'long', day: 'numeric', year: 'numeric' } 
      : { month: 'long', year: 'numeric' };
      
    return currentDate.toLocaleDateString('default', options);
  };

  return (
    <header className="calendar-header">
      <div className="header-left">
        <div 
          className="logo-container" 
          onClick={onLogoClick}
          role="button"
          tabIndex={0}
          aria-label="Go to today and month view"
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && onLogoClick) {
              e.preventDefault();
              onLogoClick();
            }
          }}
        >
          <svg className="logo-icon" viewBox="0 0 40 40" focusable="false" aria-hidden="true">
            <path fill="#4285f4" d="M31.5 4.5h-3v-3h-3v3h-11v-3h-3v3h-3c-1.6 0-3 1.4-3 3v22c0 1.6 1.4 3 3 3h26c1.6 0 3-1.4 3-3v-22c0-1.6-1.4-3-3-3zm0 25h-26v-16h26v16z"/>
            <path fill="#e37400" d="M10.5 14.5h4v4h-4z"/>
          </svg>
          <h1 className="logo-text">Calendar</h1>
        </div>
        
        <button className="today-btn" onClick={onToday}>Today</button>
        
        <div className="nav-arrows">
          <button className="icon-btn" onClick={onPrev} aria-label="Previous">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button className="icon-btn" onClick={onNext} aria-label="Next">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>
        
        <h2 className="month-display" aria-live="polite">{getDisplayText()}</h2>
      </div>

      <div className="header-right">
        <select 
          className="view-selector" 
          value={currentView} 
          onChange={(e) => onViewChange(e.target.value)}
          aria-label="Select calendar view"
        >
          <option value="day">Day</option>
          <option value="month">Month</option>
        </select>

        <div className="header-actions">
          <button className="icon-btn header-action-btn" aria-label="Settings">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
          
          {/* AUTHENTICATION UI */}
          {/* AUTHENTICATION UI */}
          {user ? (
            <div className="user-profile-container">
              <img 
                src={user.photoURL} 
                alt="User profile" 
                className="user-avatar-image"
                title={user.displayName}
              />
              <button className="sign-out-btn" onClick={onLogout}>
                Sign Out
              </button>
            </div>
          ) : (
            <button className="sign-in-btn" onClick={onLogin}>
              Sign In
            </button>
          )}

        </div>
      </div>
    </header>
  );
}

export default CalendarHeader;