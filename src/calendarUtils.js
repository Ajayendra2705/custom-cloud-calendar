// Helper: Standard leap year logic
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

// Helper: Lookup array for days in a month
function getDaysInMonth(year, month) {
  // 0-indexed: Jan=0, Feb=1, ... Dec=11
  const daysPerMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  if (month === 1 && isLeapYear(year)) {
    return 29;
  }
  return daysPerMonth[month];
}

// Helper: Sakamoto's Algorithm to find the day of the week (0 = Sun, 1 = Mon...)
function getFirstDayIndex(year, month) {
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  let y = year;
  let m = month + 1; // Algorithm expects 1-indexed months (1-12)
  
  if (m < 3) {
    y -= 1;
  }
  
  // Math.floor simulates integer division
  const dayOfWeek = (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + t[m - 1] + 1) % 7;
  return dayOfWeek;
}

export function generateMonthGrid(year, month) {
  const firstDayIndex = getFirstDayIndex(year, month);
  const daysInCurrentMonth = getDaysInMonth(year, month);
  
  // Handle wrapping back to December of the previous year
  let prevMonth = month - 1;
  let prevYear = year;
  if (prevMonth < 0) {
    prevMonth = 11;
    prevYear -= 1;
  }
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

  const grid = [];

  // Prefix: Previous month's days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    grid.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
  }

  // Core: Current month's days
  for (let i = 1; i <= daysInCurrentMonth; i++) {
    grid.push({ day: i, isCurrentMonth: true });
  }

  // FIX: Suffix: Always generate exactly 42 cells (6 rows x 7 cols)
  // This guarantees no missing days and a completely static, non-jumping UI height.
  let nextMonthDay = 1;
  while (grid.length < 42) {
    grid.push({ day: nextMonthDay++, isCurrentMonth: false });
  }

  return grid;
}