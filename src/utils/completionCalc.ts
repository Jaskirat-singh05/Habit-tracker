import { Habit, HabitLog, CompletionStats } from '../types';
import { format } from 'date-fns';

export const getCompletionStats = (
  date: Date,
  habits: Habit[],
  logs: HabitLog[]
): CompletionStats => {
  const dateStr = format(date, 'yyyy-MM-dd');
  
  // Active habits on this date
  const activeHabits = habits.filter(h => !h.archived);
  // Ideally filter by targetDays/frequency as well, but simplified here

  const todaysLogs = logs.filter(l => l.date === dateStr);
  
  const done = todaysLogs.filter(l => l.status === 'done').length;
  const skipped = todaysLogs.filter(l => l.status === 'skipped').length;
  const failed = todaysLogs.filter(l => l.status === 'failed').length;
  const total = activeHabits.length;
  const missed = total - (done + skipped + failed);

  return {
    date: dateStr,
    total,
    done,
    skipped,
    failed,
    missed: Math.max(0, missed),
    percentage: total > 0 ? (done / total) * 100 : 0
  };
};
