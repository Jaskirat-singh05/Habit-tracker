import { useAppContext } from '../store/AppContext';
import { Habit, HabitLog, LogStatus } from '../types';
import { checkBadges, BADGE_DEFINITIONS } from '../utils/badgeEngine';
import { calculateXPGain } from '../utils/xpEngine';
import { calculateStreak } from '../utils/streakCalc';
import { getCompletionStats } from '../utils/completionCalc';
import toast from 'react-hot-toast';

export const useAppActions = () => {
  const { state, dispatch } = useAppContext();

  const addHabit = (habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt'>) => {
    dispatch({
      type: 'ADD_HABIT',
      payload: {
        ...habit,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as Habit
    });
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    const existing = state.habits.find(h => h.id === id);
    if (existing) {
      dispatch({
        type: 'UPDATE_HABIT',
        payload: { ...existing, ...updates, updatedAt: new Date().toISOString() }
      });
    }
  };

  const deleteHabit = (id: string) => {
    dispatch({ type: 'DELETE_HABIT', payload: id });
  };

  const archiveHabit = (id: string) => {
    dispatch({ type: 'ARCHIVE_HABIT', payload: id });
  };

  /**
   * Log a habit and return XP gained (for UI floating animation).
   * Returns 0 if status is not 'done'.
   */
  const logHabit = (
    habitId: string,
    date: string,
    status: LogStatus,
    mood?: 1|2|3|4|5,
    note?: string
  ): number => {
    const existingLog = state.logs.find(l => l.habitId === habitId && l.date === date);

    const logEntry: HabitLog = {
      id:        existingLog ? existingLog.id : crypto.randomUUID(),
      habitId,
      date,
      status,
      mood,
      note,
      loggedAt:  new Date().toISOString()
    };

    dispatch({ type: 'LOG_HABIT', payload: logEntry });

    // Simulate next state to check badges + XP
    const nextLogs = existingLog
      ? state.logs.map(l => (l.id === existingLog.id ? logEntry : l))
      : [...state.logs, logEntry];

    const nextState = { ...state, logs: nextLogs };

    // ── Badge checking ──
    checkBadges(nextState, date, (badge) => {
      dispatch({ type: 'EARN_BADGE', payload: badge });
      const def = BADGE_DEFINITIONS.find(b => b.id === badge.badgeId);
      if (def) {
        toast(`${def.icon} Badge Unlocked: ${def.name}!`, { duration: 4000 });
      }
    });

    // ── XP calculation (only for 'done') ──
    if (status !== 'done') return 0;

    const activeHabits = state.habits.filter(h => !h.archived);

    // Check if ALL habits are now done for the day
    const doneTodayAfter = nextLogs.filter(l => l.date === date && l.status === 'done').length;
    const isAllDone      = doneTodayAfter >= activeHabits.length && activeHabits.length > 0;

    // Streak bonus
    const streakData = calculateStreak(habitId, nextLogs);
    const streakDays = streakData.currentStreak;

    // Only add all-done bonus once (when this specific tap completes the set)
    const wasAlreadyAllDone = state.logs.filter(l => l.date === date && l.status === 'done').length >= activeHabits.length;
    const applyAllDone      = isAllDone && !wasAlreadyAllDone;

    const { total: xpGained } = calculateXPGain(applyAllDone, streakDays);
    dispatch({ type: 'ADD_XP', payload: xpGained });

    return xpGained;
  };

  const clearAllData = () => {
    dispatch({ type: 'CLEAR_ALL_DATA' });
  };

  return {
    addHabit,
    updateHabit,
    deleteHabit,
    archiveHabit,
    logHabit,
    clearAllData
  };
};
