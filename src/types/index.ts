export type HabitFrequency = 'daily' | 'specific_days' | 'x_per_week';
export type HabitCategory =
  | 'Health' | 'Fitness' | 'Learning' | 'Mindfulness'
  | 'Productivity' | 'Finance' | 'Social' | 'Creative' | 'Other';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';
export type LogStatus = 'done' | 'skipped' | 'failed';
export type Theme = 'dark' | 'light' | 'system';
export type Mood = 1 | 2 | 3 | 4 | 5;

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;           // emoji
  color: string;          // hex color
  category: HabitCategory;
  frequency: HabitFrequency;
  targetDays: string[];   // ['Mon','Tue','Wed',...] — used when frequency = specific_days
  timesPerWeek: number;   // used when frequency = x_per_week
  timeOfDay: TimeOfDay;
  startDate: string;      // ISO date string YYYY-MM-DD
  archived: boolean;
  createdAt: string;      // ISO datetime
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;           // YYYY-MM-DD
  status: LogStatus;
  mood?: Mood;
  note?: string;
  loggedAt: string;       // ISO datetime
}

export interface UserProfile {
  name: string;
  avatar: string;         // emoji or initials
  theme: Theme;
  weekStartsOn: 'sunday' | 'monday';
  joinedAt: string;
  earnedBadges: EarnedBadge[];
  xp: number;             // total XP accumulated
  level: number;          // current level (1–10)
}

export interface EarnedBadge {
  badgeId: string;
  earnedAt: string;       // ISO datetime
}

export interface AppState {
  habits: Habit[];
  logs: HabitLog[];
  user: UserProfile;
  isOnboarded: boolean;
}

export interface StreakData {
  habitId: string;
  currentStreak: number;
  bestStreak: number;
  lastDoneDate: string | null;
}

export interface CompletionStats {
  date: string;
  total: number;
  done: number;
  skipped: number;
  failed: number;
  missed: number;
  percentage: number;
}

export interface XPGainEvent {
  amount: number;
  reason: 'habit_done' | 'all_done_bonus' | 'streak_bonus';
}
