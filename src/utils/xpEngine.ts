// ═══════════════════════════════════════
//  XP ENGINE — Leveling & Quotes System
// ═══════════════════════════════════════

/** XP required to REACH each level (index = level - 1) */
export const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700];

export const LEVEL_NAMES = [
  'Beginner',      // 1
  'Apprentice',    // 2
  'Challenger',    // 3
  'Warrior',       // 4
  'Champion',      // 5
  'Hero',          // 6
  'Legend',        // 7
  'Master',        // 8
  'Elite',         // 9
  'Unstoppable',   // 10
];

export interface LevelInfo {
  level: number;
  name: string;
  currentXP: number;       // XP within this level
  nextLevelXP: number;     // XP needed to reach next level from start of current
  totalXP: number;         // raw total XP
  progressPct: number;     // 0–100
  isMaxLevel: boolean;
}

export function getLevelFromXP(totalXP: number): LevelInfo {
  const xp = Math.max(0, totalXP);
  let level = 1;

  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }

  const isMaxLevel   = level >= LEVEL_THRESHOLDS.length;
  const levelStart   = LEVEL_THRESHOLDS[level - 1];
  const levelEnd     = isMaxLevel ? LEVEL_THRESHOLDS[level - 1] + 500 : LEVEL_THRESHOLDS[level];
  const currentXP    = xp - levelStart;
  const nextLevelXP  = levelEnd - levelStart;
  const progressPct  = isMaxLevel ? 100 : Math.min(100, (currentXP / nextLevelXP) * 100);

  return {
    level,
    name: LEVEL_NAMES[level - 1] ?? 'Unstoppable',
    currentXP,
    nextLevelXP,
    totalXP: xp,
    progressPct,
    isMaxLevel,
  };
}

/** XP gains */
export const XP_HABIT_DONE      = 10;
export const XP_ALL_DONE_BONUS  = 25;
export const XP_STREAK_BONUS    = 5;

/**
 * Calculate total XP for a single log action.
 * @param isAllDone     All habits in the day are now done
 * @param streakDays    Current streak length (before this log)
 */
export function calculateXPGain(
  isAllDone: boolean,
  streakDays: number,
): { total: number; breakdown: string[] } {
  const breakdown: string[] = [];
  let total = 0;

  total += XP_HABIT_DONE;
  breakdown.push(`+${XP_HABIT_DONE} habit`);

  if (isAllDone) {
    total += XP_ALL_DONE_BONUS;
    breakdown.push(`+${XP_ALL_DONE_BONUS} all done!`);
  }

  if (streakDays > 0) {
    total += XP_STREAK_BONUS;
    breakdown.push(`+${XP_STREAK_BONUS} streak`);
  }

  return { total, breakdown };
}

// ═══════════════════════════════════
//  DAILY MOTIVATIONAL QUOTES
// ═══════════════════════════════════
export const DAILY_QUOTES: { text: string; author: string }[] = [
  { text: 'We are what we repeatedly do. Excellence is not an act, but a habit.', author: 'Aristotle' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { text: 'Discipline is the bridge between goals and accomplishment.', author: 'Jim Rohn' },
  { text: 'A year from now you may wish you had started today.', author: 'Karen Lamb' },
  { text: 'The difference between who you are and who you want to be is what you do.', author: 'Unknown' },
  { text: 'Don\'t count the days, make the days count.', author: 'Muhammad Ali' },
  { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { text: 'The harder you work for something, the greater you\'ll feel when you achieve it.', author: 'Unknown' },
  { text: 'Push yourself, because no one else is going to do it for you.', author: 'Unknown' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Unknown' },
  { text: 'Motivation is what gets you started. Habit is what keeps you going.', author: 'Jim Ryun' },
  { text: 'You don\'t have to be extreme, just consistent.', author: 'Unknown' },
  { text: 'The pain you feel today will be the strength you feel tomorrow.', author: 'Unknown' },
  { text: 'Don\'t stop when you\'re tired. Stop when you\'re done.', author: 'Unknown' },
  { text: 'Your future is created by what you do today, not tomorrow.', author: 'Unknown' },
  { text: 'Do something today that your future self will thank you for.', author: 'Unknown' },
  { text: 'Champions keep playing until they get it right.', author: 'Billie Jean King' },
];

/** Pick today's quote deterministically by day-of-year */
export function getDailyQuote(): { text: string; author: string } {
  const now     = new Date();
  const start   = new Date(now.getFullYear(), 0, 0);
  const diff    = now.getTime() - start.getTime();
  const oneDay  = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}
