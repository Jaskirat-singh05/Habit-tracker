import { HabitLog, StreakData } from '../types';
import { differenceInDays, isSameDay } from 'date-fns';

export const calculateStreak = (habitId: string, logs: HabitLog[], today: Date = new Date()): StreakData => {
  const habitLogs = logs
    .filter(l => l.habitId === habitId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let tempStreak = 0;
  let maxStreak = 0;
  let lastDate: Date | null = null;
  let lastDoneDate: string | null = null;

  habitLogs.forEach(log => {
    if (log.status === 'done') {
      if (!lastDate) {
        tempStreak = 1;
      } else {
        const diff = differenceInDays(new Date(log.date), lastDate);
        if (diff === 1) tempStreak++;
        else if (diff > 1) tempStreak = 1;
      }
      lastDate = new Date(log.date);
      lastDoneDate = log.date;
    } else if (log.status === 'skipped') {
      if (lastDate && differenceInDays(new Date(log.date), lastDate) === 1) {
        lastDate = new Date(log.date);
      }
    } else if (log.status === 'failed') {
      tempStreak = 0;
      lastDate = new Date(log.date);
    }
    if (tempStreak > maxStreak) maxStreak = tempStreak;
  });

  let curr = 0;
  let checkDate = today;
  
  const sortedDesc = [...habitLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  for (const log of sortedDesc) {
    const logDate = new Date(log.date);
    const diff = differenceInDays(checkDate, logDate);
    
    if (diff > 1 && !isSameDay(checkDate, today)) break;
    
    if (log.status === 'done') {
      curr++;
      checkDate = logDate;
    } else if (log.status === 'skipped') {
      checkDate = logDate;
    } else if (log.status === 'failed') {
      break;
    }
  }

  return { habitId, currentStreak: curr, bestStreak: maxStreak, lastDoneDate };
};
