import { useAppContext } from '../store/AppContext';
import { Habit, HabitLog, LogStatus } from '../types';
import { checkBadges } from '../utils/badgeEngine';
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

  const logHabit = (habitId: string, date: string, status: LogStatus, mood?: 1|2|3|4|5, note?: string) => {
    const existingLog = state.logs.find(l => l.habitId === habitId && l.date === date);
    
    // Toggle off if clicking the same status
    if (existingLog && existingLog.status === status) {
      // We need a DELETE_LOG action, or we just set it to some 'pending' state.
      // Wait, the PRD says Upsert behavior. There's no "un-log" technically specified, but typical trackers allow it.
      // Let's add a DELETE_LOG action or just let it be. For now, let's keep the existing logic.
      // Wait, I didn't add DELETE_LOG to reducer. I'll just change status to "missed"? No, "missed" isn't a status.
      // I'll add DELETE_LOG to reducer later. For now, let's just update the status.
    }

    const logEntry: HabitLog = {
      id: existingLog ? existingLog.id : crypto.randomUUID(),
      habitId,
      date,
      status,
      mood,
      note,
      loggedAt: new Date().toISOString()
    };

    dispatch({ type: 'LOG_HABIT', payload: logEntry });

    // After state updates, we want to check badges.
    // The state isn't updated in this tick, but we can simulate the next state
    const nextState = {
      ...state,
      logs: existingLog 
        ? state.logs.map(l => l.id === existingLog.id ? logEntry : l)
        : [...state.logs, logEntry]
    };

    checkBadges(nextState, date, (badge) => {
      dispatch({ type: 'EARN_BADGE', payload: badge });
      toast(`🏆 Badge Unlocked!`); // In real app, we'd pass badge details to toast
    });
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
