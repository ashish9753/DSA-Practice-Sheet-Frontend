import { RANKS } from './constants';

export function getRankForPercent(percent) {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (percent >= rank.minPercent) {
      current = rank;
    }
  }
  return current;
}

function toLocalDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildActivityData(userProgress, range = 'Current') {
  const countsByDate = new Map();
  const years = new Set();

  for (const item of userProgress) {
    if (item.status !== 'SOLVED' || !item.solvedAt) continue;
    const date = new Date(item.solvedAt);
    if (Number.isNaN(date.getTime())) continue;
    const key = toLocalDateKey(date);
    countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
    years.add(date.getFullYear());
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toLocalDateKey(today);
  const solvedToday = countsByDate.get(todayKey) || 0;

  // Compute max streak & current streak across all recorded solved dates.
  const sortedDates = Array.from(countsByDate.keys()).sort();
  let maxStreak = 0;
  let running = 0;
  let prev = null;

  for (const key of sortedDates) {
    const dt = new Date(`${key}T00:00:00`);
    if (prev) {
      const diffDays = Math.round((dt - prev) / 86_400_000);
      running = diffDays === 1 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > maxStreak) maxStreak = running;
    prev = dt;
  }

  let currentStreak = 0;
  const cursor = new Date(today);
  if (!countsByDate.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (countsByDate.has(toLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Build 26-week (6-month) grid matching the screenshot layout.
  const endDate =
    range === 'Current'
      ? new Date(today)
      : new Date(Number(range), 11, 31);
  endDate.setHours(0, 0, 0, 0);

  const totalWeeks = range === 'Current' ? 26 : 52;
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - (totalWeeks * 7 - 1));
  // Align to Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const weeks = [];
  const monthLabels = [];
  let lastMonth = -1;
  const iter = new Date(startDate);

  while (iter <= endDate) {
    const week = [];
    for (let day = 0; day < 7; day++) {
      const key = toLocalDateKey(iter);
      const isFuture = iter > today || iter > endDate;
      const count = isFuture ? 0 : countsByDate.get(key) || 0;
      week.push({
        key,
        date: new Date(iter),
        count,
        isToday: key === todayKey,
        isFuture,
      });
      if (day === 0 && iter.getMonth() !== lastMonth && iter <= endDate) {
        monthLabels.push({
          weekIndex: weeks.length,
          label: iter.toLocaleString('en-US', { month: 'short' }),
        });
        lastMonth = iter.getMonth();
      }
      iter.setDate(iter.getDate() + 1);
    }
    weeks.push(week);
  }

  const availableYears = Array.from(years)
    .sort((a, b) => b - a)
    .map(String);

  return {
    weeks,
    monthLabels,
    maxStreak,
    currentStreak,
    solvedToday,
    availableYears,
  };
}

export function getHeatColor(count) {
  if (count <= 0) return 'bg-[#1f2128] dark:bg-[#1e2027]';
  if (count === 1) return 'bg-emerald-900';
  if (count === 2) return 'bg-emerald-700';
  if (count <= 4) return 'bg-emerald-500';
  return 'bg-emerald-400';
}
