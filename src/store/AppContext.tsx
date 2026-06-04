import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, Habit, HabitLog, UserProfile, EarnedBadge } from '../types';
import { loadStorage, saveStorage } from '../hooks/useStorage';

type Action =
  | { type: 'ADD_HABIT'; payload: Habit }
  | { type: 'UPDATE_HABIT'; payload: Habit }
  | { type: 'DELETE_HABIT'; payload: string }
  | { type: 'ARCHIVE_HABIT'; payload: string }
  | { type: 'LOG_HABIT'; payload: HabitLog }
  | { type: 'UPDATE_USER'; payload: Partial<UserProfile> }
  | { type: 'EARN_BADGE'; payload: EarnedBadge }
  | { type: 'ADD_XP'; payload: number }
  | { type: 'SET_ONBOARDED'; payload: boolean }
  | { type: 'CLEAR_ALL_DATA' }
  | { type: 'LOAD_STATE'; payload: AppState };

const initialState: AppState = {
  habits: [],
  logs: [],
  user: {
    name: '',
    avatar: '🧑',
    theme: 'dark',
    weekStartsOn: 'sunday',
    joinedAt: new Date().toISOString(),
    earnedBadges: [],
    xp: 0,
    level: 1,
  },
  isOnboarded: false
};

import { getLevelFromXP } from '../utils/xpEngine';

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.payload] };
    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map(h => h.id === action.payload.id ? action.payload : h)
      };
    case 'DELETE_HABIT':
      return {
        ...state,
        habits: state.habits.filter(h => h.id !== action.payload),
        logs: state.logs.filter(l => l.habitId !== action.payload)
      };
    case 'ARCHIVE_HABIT':
      return {
        ...state,
        habits: state.habits.map(h => h.id === action.payload ? { ...h, archived: true } : h)
      };
    case 'LOG_HABIT': {
      const existingLogIndex = state.logs.findIndex(
        l => l.habitId === action.payload.habitId && l.date === action.payload.date
      );
      if (existingLogIndex >= 0) {
        const updatedLogs = [...state.logs];
        updatedLogs[existingLogIndex] = action.payload;
        return { ...state, logs: updatedLogs };
      }
      return { ...state, logs: [...state.logs, action.payload] };
    }
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    case 'EARN_BADGE':
      return { ...state, user: { ...state.user, earnedBadges: [...state.user.earnedBadges, action.payload] } };
    case 'ADD_XP': {
      const newXP    = (state.user.xp || 0) + action.payload;
      const { level } = getLevelFromXP(newXP);
      return { ...state, user: { ...state.user, xp: newXP, level } };
    }
    case 'SET_ONBOARDED':
      return { ...state, isOnboarded: action.payload };
    case 'CLEAR_ALL_DATA':
      return initialState;
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initial load
  useEffect(() => {
    const loadedHabits = loadStorage<Habit[]>('hf_habits', []);
    const loadedLogs   = loadStorage<HabitLog[]>('hf_logs', []);
    const loadedUser   = loadStorage<UserProfile>('hf_user', initialState.user);
    const loadedOnboardedStr = loadStorage<string>('hf_onboarded', 'false');

    // Ensure legacy saves without xp/level still work
    const safeUser: UserProfile = {
      ...initialState.user,
      ...loadedUser,
      xp:    loadedUser.xp    ?? 0,
      level: loadedUser.level ?? 1,
      earnedBadges: loadedUser.earnedBadges ?? [],
    };

    dispatch({
      type: 'LOAD_STATE',
      payload: {
        habits: loadedHabits,
        logs: loadedLogs,
        user: safeUser,
        isOnboarded: loadedOnboardedStr === 'true'
      }
    });
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    saveStorage('hf_habits',    state.habits);
    saveStorage('hf_logs',      state.logs);
    saveStorage('hf_user',      state.user);
    saveStorage('hf_onboarded', String(state.isOnboarded));

    // Theme management
    if (state.user.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    } else if (state.user.theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.classList.remove('dark');
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    }
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
