import { AppState, EarnedBadge } from '../types';
import { calculateStreak } from './streakCalc';
import { getCompletionStats } from './completionCalc';
import { subDays, eachDayOfInterval, format } from 'date-fns';

export const BADGE_DEFINITIONS = [
  // ── Streak Badges ──
  {
    id: 'fire_starter',
    icon: '🔥',
    name: 'Fire Starter',
    desc: 'Maintain a 3-day streak on any habit',
    category: 'Streaks',
    requirement: 'Reach a 3-day streak',
  },
  {
    id: 'on_a_roll',
    icon: '🔥🔥',
    name: 'On a Roll',
    desc: 'Maintain a 7-day streak on any habit',
    category: 'Streaks',
    requirement: 'Reach a 7-day streak',
  },
  {
    id: 'diamond_habit',
    icon: '💎',
    name: 'Diamond Habit',
    desc: 'Maintain a 30-day streak on any habit',
    category: 'Streaks',
    requirement: 'Reach a 30-day streak',
  },
  {
    id: 'unstoppable',
    icon: '👑',
    name: 'Unstoppable',
    desc: 'Maintain a 100-day streak on any habit',
    category: 'Streaks',
    requirement: 'Reach a 100-day streak',
  },
  // ── Completion Badges ──
  {
    id: 'first_step',
    icon: '✅',
    name: 'First Step',
    desc: 'Complete your very first habit',
    category: 'Completion',
    requirement: 'Log 1 habit as done',
  },
  {
    id: 'perfect_day',
    icon: '🌟',
    name: 'Perfect Day',
    desc: 'Complete all habits in a single day',
    category: 'Completion',
    requirement: '100% completion on any day',
  },
  {
    id: 'perfect_week',
    icon: '🏆',
    name: 'Perfect Week',
    desc: 'Complete all habits every day for 7 days',
    category: 'Completion',
    requirement: '7 consecutive perfect days',
  },
  {
    id: 'century_club',
    icon: '💯',
    name: 'Century Club',
    desc: 'Complete 100 habits total',
    category: 'Completion',
    requirement: '100 total habits done',
  },
  // ── Consistency Badges ──
  {
    id: 'early_bird',
    icon: '🌅',
    name: 'Early Bird',
    desc: 'Complete a morning habit 10 days in a row',
    category: 'Consistency',
    requirement: 'Morning habit done 10 times',
  },
  {
    id: 'knowledge_seeker',
    icon: '📚',
    name: 'Knowledge Seeker',
    desc: 'Complete a Learning habit 15 times',
    category: 'Consistency',
    requirement: 'Learning habit done 15 times',
  },
  {
    id: 'hydration_hero',
    icon: '💧',
    name: 'Hydration Hero',
    desc: 'Complete a Health habit 20 times',
    category: 'Consistency',
    requirement: 'Health habit done 20 times',
  },
  // ── Milestone Badges ──
  {
    id: 'building_momentum',
    icon: '🚀',
    name: 'Building Momentum',
    desc: 'Complete 50 habits total',
    category: 'Milestones',
    requirement: '50 total habits done',
  },
  {
    id: 'variety_pack',
    icon: '🎨',
    name: 'Variety Pack',
    desc: 'Have habits active in 5+ different categories',
    category: 'Milestones',
    requirement: '5+ habit categories',
  },
  {
    id: 'night_owl',
    icon: '🦉',
    name: 'Night Owl',
    desc: 'Log a habit after 11 PM',
    category: 'Milestones',
    requirement: 'Log after 11 PM',
  },
];

export const checkBadges = (
  state: AppState,
  actionDate: string,
  onBadgeEarned: (badge: EarnedBadge) => void
) => {
  const { habits, logs, user } = state;
  const earnedIds = new Set(user.earnedBadges.map(b => b.badgeId));

  const earn = (id: string) => {
    if (!earnedIds.has(id)) {
      onBadgeEarned({ badgeId: id, earnedAt: new Date().toISOString() });
      earnedIds.add(id);
    }
  };

  const activeHabits = habits.filter(h => !h.archived);
  const doneLogs     = logs.filter(l => l.status === 'done');
  const totalDone    = doneLogs.length;

  // ── Completion milestones ──
  if (totalDone >= 1)   earn('first_step');
  if (totalDone >= 50)  earn('building_momentum');
  if (totalDone >= 100) earn('century_club');

  // ── Night Owl ──
  const latestLog = [...logs].sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())[0];
  if (latestLog && new Date(latestLog.loggedAt).getHours() >= 23) earn('night_owl');

  // ── Variety Pack ──
  const categories = new Set(activeHabits.map(h => h.category));
  if (categories.size >= 5) earn('variety_pack');

  // ── Streak Badges ──
  let maxBestStreak = 0;
  habits.forEach(h => {
    const { bestStreak } = calculateStreak(h.id, logs);
    if (bestStreak > maxBestStreak) maxBestStreak = bestStreak;
  });
  if (maxBestStreak >= 3)   earn('fire_starter');
  if (maxBestStreak >= 7)   earn('on_a_roll');
  if (maxBestStreak >= 30)  earn('diamond_habit');
  if (maxBestStreak >= 100) earn('unstoppable');

  // ── Perfect Day ──
  const todayStats = getCompletionStats(new Date(actionDate), activeHabits, logs);
  if (todayStats.percentage === 100 && todayStats.total > 0) earn('perfect_day');

  // ── Perfect Week — 7 consecutive perfect days ──
  if (!earnedIds.has('perfect_week') && activeHabits.length > 0) {
    const end   = new Date(actionDate);
    const start = subDays(end, 6);
    const days  = eachDayOfInterval({ start, end });
    const allPerfect = days.every(d => {
      const s = getCompletionStats(d, activeHabits, logs);
      return s.total > 0 && s.percentage === 100;
    });
    if (allPerfect) earn('perfect_week');
  }

  // ── Early Bird — morning habit done 10+ times total ──
  const morningHabits = habits.filter(h => h.timeOfDay === 'morning');
  const morningDone   = doneLogs.filter(l => morningHabits.some(h => h.id === l.habitId));
  if (morningDone.length >= 10) earn('early_bird');

  // ── Knowledge Seeker ──
  const learningHabits = habits.filter(h => h.category === 'Learning');
  const learningDone   = doneLogs.filter(l => learningHabits.some(h => h.id === l.habitId));
  if (learningDone.length >= 15) earn('knowledge_seeker');

  // ── Hydration Hero ──
  const healthHabits = habits.filter(h => h.category === 'Health');
  const healthDone   = doneLogs.filter(l => healthHabits.some(h => h.id === l.habitId));
  if (healthDone.length >= 20) earn('hydration_hero');
};
