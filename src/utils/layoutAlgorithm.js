/**
 * Calculates the absolute CSS positioning for calendar events so they don't overlap visually.
 * * @param {Array} events - The list of events for a single day
 * @returns {Array} The events array mapped with a new `style` property
 */
export function calculateEventLayout(events) {
  if (!events || events.length === 0) return [];

  const MINUTES_IN_DAY = 1440; // 24 hours * 60 minutes

  // 1. Sanitize and Cache Timestamps (Massive performance boost for sorting)
  const sanitizedEvents = events.map(event => {
    // Ensure we are working with native Date objects whether passed strings or Dates
    const startObj = new Date(event.start);
    const endObj = new Date(event.end);
    
    return {
      ...event,
      _startObj: startObj,
      _endObj: endObj,
      _startTimeMs: startObj.getTime(),
      _endTimeMs: endObj.getTime()
    };
  });

  // 2. Sort events by start time ascending, then by end time descending
  sanitizedEvents.sort((a, b) => {
    const startDiff = a._startTimeMs - b._startTimeMs;
    if (startDiff !== 0) return startDiff;
    return b._endTimeMs - a._endTimeMs;
  });

  const layoutedEvents = [];
  let currentCluster = [];
  let clusterEndMs = null;

  // --- CLUSTER PROCESSING ENGINE ---
  const processCluster = (cluster) => {
    const columns = []; // Array tracking the end time (in Ms) of the last event in each column

    // A. Assign Columns (Greedy Algorithm)
    cluster.forEach(event => {
      let placed = false;
      for (let i = 0; i < columns.length; i++) {
        // If the event starts exactly when or after the last event in this column ends
        if (event._startTimeMs >= columns[i]) {
          event._column = i;
          columns[i] = event._endTimeMs;
          placed = true;
          break;
        }
      }
      
      // If it overlaps with ALL existing columns, we must create a new column
      if (!placed) {
        event._column = columns.length;
        columns.push(event._endTimeMs);
      }
    });

    const numColumns = columns.length;

    // B. Calculate final CSS percentages for the UI
    cluster.forEach(event => {
      const startMinutes = event._startObj.getHours() * 60 + event._startObj.getMinutes();
      const endMinutes = event._endObj.getHours() * 60 + event._endObj.getMinutes();
      
      // Fix: Ensure 0-minute events (milestones) still render as a minimum sliver
      const rawDuration = endMinutes - startMinutes;
      const duration = rawDuration > 0 ? rawDuration : 15; 

      layoutedEvents.push({
        ...event,
        style: {
          top: `${(startMinutes / MINUTES_IN_DAY) * 100}%`,
          height: `${(duration / MINUTES_IN_DAY) * 100}%`,
          width: `calc(${100 / numColumns}% - 2px)`, // -2px gives a tiny gap between side-by-side events
          left: `${(event._column / numColumns) * 100}%`,
          position: 'absolute'
        }
      });
      
      // Clean up the temporary cached properties before returning to the UI
      delete layoutedEvents[layoutedEvents.length - 1]._startObj;
      delete layoutedEvents[layoutedEvents.length - 1]._endObj;
      delete layoutedEvents[layoutedEvents.length - 1]._startTimeMs;
      delete layoutedEvents[layoutedEvents.length - 1]._endTimeMs;
      delete layoutedEvents[layoutedEvents.length - 1]._column;
    });
  };

  // 3. Group events into intersecting clusters
  sanitizedEvents.forEach(event => {
    if (clusterEndMs === null || event._startTimeMs < clusterEndMs) {
      // Intersects with current cluster
      currentCluster.push(event);
      if (clusterEndMs === null || event._endTimeMs > clusterEndMs) {
        clusterEndMs = event._endTimeMs;
      }
    } else {
      // Doesn't intersect! Process the old cluster and start a new one
      processCluster(currentCluster);
      currentCluster = [event];
      clusterEndMs = event._endTimeMs;
    }
  });

  // Process the final lingering cluster
  if (currentCluster.length > 0) {
    processCluster(currentCluster);
  }

  return layoutedEvents;
}